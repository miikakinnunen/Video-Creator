"""Evaluate proposed conservative gates against retained CTC/PCM evidence.

This is a design prototype, not a production acceptance implementation.
"""
import argparse
import json
import math
from pathlib import Path

LIMITS = dict(minimumWordMeanProbability=.85, minimumCharacterProbability=.5,
              maximumCropEdgeSpreadSeconds=.04, maximumRawEndpointDisplacementSeconds=.75,
              maximumOutgoingTailSeconds=.4, maximumIncomingEdgeDistanceSeconds=.1,
              modelFrameToleranceSeconds=.025, insertionOwnershipGuardSeconds=.025,
              minimumQuietSeconds=.04, nativeInsertionGuardSeconds=.01)


def supports(candidate, outgoing_end, incoming_start):
    start, end = candidate['globalStart'], candidate['globalEnd']
    # Native 20ms quiet run plus 10ms guard needs 20ms on either side.
    native_half = LIMITS['minimumQuietSeconds'] / 2
    low = max(start + native_half, outgoing_end + LIMITS['insertionOwnershipGuardSeconds'])
    high = min(end - native_half, incoming_start - LIMITS['insertionOwnershipGuardSeconds'])
    return (not candidate.get('touchesWindowEdge', False)
            and end - start >= LIMITS['minimumQuietSeconds'] - 1e-9
            and 0 <= start - outgoing_end <= LIMITS['maximumOutgoingTailSeconds']
            and -LIMITS['maximumIncomingEdgeDistanceSeconds'] <= end - incoming_start <= LIMITS['modelFrameToleranceSeconds']
            and low <= high)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    report = json.loads(args.input.read_text())
    results = []
    for boundary in report['boundaries']:
        out_id = boundary['outgoingWord']['wordId']
        in_id = boundary['incomingWord']['wordId']
        boundary_words = [w for run in boundary['runs'] for w in run['words'] if w['wordId'] in [out_id, in_id]]
        confidence_ok = all(w['meanCharacterProbability'] >= LIMITS['minimumWordMeanProbability']
                            and w['minimumCharacterProbability'] >= LIMITS['minimumCharacterProbability'] for w in boundary_words)
        stability_ok = max(boundary['outgoingEdgeSpreadSeconds'], boundary['incomingEdgeSpreadSeconds']) <= LIMITS['maximumCropEdgeSpreadSeconds'] + 1e-9
        candidates = []
        for candidate in boundary['candidates']:
            raw_end = report['sourceOffsets'][boundary['outgoingSegmentId']] + boundary['outgoingWord']['endSeconds']
            raw_start = report['sourceOffsets'][boundary['incomingSegmentId']] + boundary['incomingWord']['startSeconds']
            displacement_ok = max(abs(candidate['globalStart'] - raw_end), abs(candidate['globalEnd'] - raw_start)) <= LIMITS['maximumRawEndpointDisplacementSeconds']
            gates = [supports(candidate, run['outgoingEndSeconds'], run['incomingStartSeconds']) for run in boundary['runs']]
            low = max(candidate['globalStart'] + LIMITS['minimumQuietSeconds']/2,
                      max(run['outgoingEndSeconds'] for run in boundary['runs']) + LIMITS['insertionOwnershipGuardSeconds'])
            high = min(candidate['globalEnd'] - LIMITS['minimumQuietSeconds']/2,
                       min(run['incomingStartSeconds'] for run in boundary['runs']) - LIMITS['insertionOwnershipGuardSeconds'])
            rate = report['sourceSampleRate']
            first_frame = math.ceil(low * rate - 1e-7)
            last_frame = math.floor(high * rate + 1e-7)
            insertion_frame = (first_frame + last_frame) // 2 if first_frame <= last_frame else None
            candidates.append(dict(**candidate, confidenceGate=confidence_ok, stabilityGate=stability_ok,
                                   displacementGate=displacement_ok, cropOwnershipGates=gates,
                                   commonInsertionInterval=[low, high],
                                   proposedInsertionFrame=insertion_frame,
                                   proposedInsertionSeconds=insertion_frame/rate if insertion_frame is not None else None,
                                   proposedGatePassed=confidence_ok and stability_ok and displacement_ok and all(gates) and insertion_frame is not None))
        supported = [c for c in candidates if c['proposedGatePassed']]
        controls = boundary['runs'][0]['controls']
        wrong = controls['wrongOutgoingReference']
        silence = controls['silenceWithCompleteReference']
        low = controls['lowAmplitudeSpeech']
        wrong_rejected = (wrong['meanCharacterProbability'] < LIMITS['minimumWordMeanProbability']
                          or wrong['minimumCharacterProbability'] < LIMITS['minimumCharacterProbability'])
        silence_rejected = (silence['meanCharacterProbability'] < LIMITS['minimumWordMeanProbability']
                            or silence['minimumCharacterProbability'] < LIMITS['minimumCharacterProbability'])
        low_candidate = dict(globalStart=low['candidateStartSeconds'], globalEnd=low['candidateEndSeconds'])
        low_rejected = not supports(low_candidate, low['outgoingEndSeconds'], low['incomingStartSeconds'])
        assert wrong_rejected and silence_rejected and low_rejected
        results.append(dict(outgoingSceneId=boundary['outgoingSceneId'], incomingSceneId=boundary['incomingSceneId'],
                            candidates=candidates, uniqueProposedCandidate=len(supported) == 1,
                            wrongReferenceRejected=wrong_rejected, silenceRejected=silence_rejected,
                            quietSpeechRejectedByOwnership=low_rejected, accepted=False))
        print(f"{boundary['outgoingSceneId']}: {len(supported)} proposed candidates; all three negative controls rejected")
    # Exercise ambiguity and incomplete-window decisions without model inference.
    ambiguous = [dict(globalStart=.88, globalEnd=.93), dict(globalStart=.94, globalEnd=.99)]
    assert sum(supports(c, .6, 1.02) for c in ambiguous) == 2
    incomplete = dict(globalStart=.88, globalEnd=.93, touchesWindowEdge=True)
    assert not supports(incomplete, .6, 1.02)
    assert len(results) == 14 and all(b['uniqueProposedCandidate'] for b in results)
    output = dict(status='design-prototype-not-production-acceptance', limits=LIMITS,
                  inferenceReport=args.input.name, model=report['model'], modelSha256=report['modelSha256'],
                  uniqueCandidates=14, wrongReferenceRejections=14, silenceRejections=14,
                  quietSpeechOwnershipRejections=14, syntheticAmbiguityRejected=True,
                  incompleteWindowRejected=True, sourceAudioUnchanged=report['sourceAudioUnchanged'], boundaries=results)
    args.output.write_text(json.dumps(output, indent=2) + '\n')
    print('14 unique design candidates; 42 real-model negative controls rejected; zero production cuts accepted.')


if __name__ == '__main__':
    main()

/** Encodes actual multipart bytes for public HTTP tests, including misleading labels. */
export function multipartImage(metadata: unknown, bytes: Buffer, extraFile = false) {
  const boundary = "scene-image-test-boundary";
  const field = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="metadata"\r\n\r\n${JSON.stringify(metadata)}\r\n`);
  const file = Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="image"; filename="../../misleading.mp4"\r\nContent-Type: video/mp4\r\n\r\n`), bytes, Buffer.from("\r\n")]);
  return { headers: { "content-type": `multipart/form-data; boundary=${boundary}` }, payload: Buffer.concat([field, file, ...(extraFile ? [file] : []), Buffer.from(`--${boundary}--\r\n`)]) };
}

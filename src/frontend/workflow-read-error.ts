import { ShellApiError, ShellInvalidResponseError, ShellNetworkError } from "./api-client.js";
import { ReadDeadlineError } from "./read-with-deadline.js";

/** Identifies read failures with safe guidance for the main feedback surface. */
export function workflowReadFailure(error: unknown): { readonly message: string; readonly operatorVisible: boolean } {
  if (error instanceof ReadDeadlineError) {
    return { message: "The browser stopped waiting for the workflow read. Retry to check again.", operatorVisible: true };
  }
  if (error instanceof ShellNetworkError || error instanceof ShellInvalidResponseError) {
    return { message: error.message, operatorVisible: true };
  }
  if (error instanceof ShellApiError) {
    const { payload, statusCode } = error;
    if (typeof payload === "object" && payload !== null && "message" in payload && typeof payload.message === "string") {
      return { message: payload.message, operatorVisible: false };
    }
    if (statusCode === 504) {
      return { message: "Gateway timeout (HTTP 504). Retry to check again.", operatorVisible: true };
    }
  }
  return { message: error instanceof Error ? error.message : String(error), operatorVisible: false };
}

/** Describes the source of a failed ordinary workflow observation. */
export function workflowReadErrorMessage(error: unknown): string {
  return workflowReadFailure(error).message;
}

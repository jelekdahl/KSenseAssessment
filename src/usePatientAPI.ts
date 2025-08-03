import { Patient } from "./patient";
import { EvalResults } from "./evalResults";

const processPatients = function (apiKey: string,
    process: (patients: Patient[]) => void,
    pageSize: number = 5, page: number = 1, processed: number = 0):
    Promise<Response | undefined> {

  const request = buildGetRequest(apiKey, page, pageSize);
  return tryRequest(request, 5).then(
    result => {
      processResults(result, process);
      let nowProcessed = increaseProcessed(result, processed);
      if (!hasNext(result, processed)) return Promise.resolve(undefined);
      return processPatients(apiKey, process, pageSize, page + 1, nowProcessed);
    },
    reason => {
      console.log(reason);
      return Promise.reject(new Error("Processing failed."));
    }
  );
}

const submitEvalResults = function (apiKey: string,
    evalResults: object): Promise<Response> {
  
  const request = buildPostRequest(apiKey, evalResults as EvalResults);
  return fetch(request).then(result => result.json())
}

const processResults = function (result: any, process: (data: Patient[]) => void) {
  let data = result.data || result.patients;
  if (!data) {
    console.log(result);
  }
  process(data);
}

const increaseProcessed = function(result: any, processed: number): number {
  if (result.data) return processed + result.data.length;
  if (result.patients) return processed + result.patients.length;
  console.log(result);
  return Infinity;
}

const hasNext = function (result: any, processed: number): boolean {
  if (result.pagination) return result.pagination.hasNext;
  if (result.patients && result.total_records) {
    return result.total_records > result.patients.length + processed;
  }
  console.log(result);
  return false;
}

const buildGetRequest = function (apiKey: string, page: number,
    limit: number): RequestInfo {
  let headers: Headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");
  headers.set("x-api-key", apiKey);

  return new Request(getRequestUrl(page, limit), {
    method: "GET",
    headers: headers
  });
}

const buildPostRequest = function (apiKey: string,
    evalResults: EvalResults): RequestInfo {
  let headers: Headers = new Headers();
  headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");
  headers.set("x-api-key", apiKey);

  return new Request(postRequestUrl(), {
    method: "POST",
    headers: headers,
    body: JSON.stringify(evalResults)
  });
}

const getRequestUrl = function (page: number, limit: number): string {
  return "https://assessment.ksensetech.com/api/patients?"
    + `page=${page}&limit=${limit}`;
}

const postRequestUrl = function (): string {
  return "https://assessment.ksensetech.com/api/submit-assessment";
}

export const tryRequest = function(request: RequestInfo, retries: number,
    msDelay: number = 0): Promise<any> {
  
  if (retries < 0) {
    return failedRequest();
  }
  
  return delay(msDelay).then(() => {
    return fetch(request).then(result => result.json()).then(
      result => {
        if (!result.error) return result;

        console.log("Error occurred during request: " + result.error + ". "
          + `${retries ?? 0} retr${retries == 1 ? "y" : "ies"} left.`);
        
        let retryMS = 0; 
        if (retries && result.retry_after) {
          retryMS = Number(result.retry_after) * 1000;
          console.log(`Will retry after ${result.retry_after} seconds.`);
        }
        return tryRequest(request, retries - 1, retryMS);
      }
    );
  });
}

const delay = function(ms: number): Promise<Response> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const failedRequest = function(): Promise<Response> {
  return Promise.reject(new Error("All fetch attempts failed."));
}

export {
  processPatients,
  submitEvalResults
};
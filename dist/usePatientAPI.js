"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitEvalResults = exports.processPatients = exports.tryRequest = void 0;
const processPatients = function (apiKey, process, pageSize = 5, page = 1, processed = 0) {
    const request = buildGetRequest(apiKey, page, pageSize);
    return (0, exports.tryRequest)(request, 5).then(result => {
        processResults(result, process);
        let nowProcessed = increaseProcessed(result, processed);
        if (!hasNext(result, processed))
            return Promise.resolve(undefined);
        return processPatients(apiKey, process, pageSize, page + 1, nowProcessed);
    }, reason => {
        console.log(reason);
        return Promise.reject(new Error("Processing failed."));
    });
};
exports.processPatients = processPatients;
const submitEvalResults = function (apiKey, evalResults) {
    const request = buildPostRequest(apiKey, evalResults);
    return fetch(request).then(result => result.json());
};
exports.submitEvalResults = submitEvalResults;
const processResults = function (result, process) {
    let data = result.data || result.patients;
    if (!data) {
        console.log(result);
    }
    process(data);
};
const increaseProcessed = function (result, processed) {
    if (result.data)
        return processed + result.data.length;
    if (result.patients)
        return processed + result.patients.length;
    console.log(result);
    return Infinity;
};
const hasNext = function (result, processed) {
    if (result.pagination)
        return result.pagination.hasNext;
    if (result.patients && result.total_records) {
        return result.total_records > result.patients.length + processed;
    }
    console.log(result);
    return false;
};
const buildGetRequest = function (apiKey, page, limit) {
    let headers = new Headers();
    headers.set("Content-Type", "application/json");
    headers.set("Accept", "application/json");
    headers.set("x-api-key", apiKey);
    return new Request(getRequestUrl(page, limit), {
        method: "GET",
        headers: headers
    });
};
const buildPostRequest = function (apiKey, evalResults) {
    let headers = new Headers();
    headers.set("Content-Type", "application/json");
    headers.set("Accept", "application/json");
    headers.set("x-api-key", apiKey);
    return new Request(postRequestUrl(), {
        method: "POST",
        headers: headers,
        body: JSON.stringify(evalResults)
    });
};
const getRequestUrl = function (page, limit) {
    return "https://assessment.ksensetech.com/api/patients?"
        + `page=${page}&limit=${limit}`;
};
const postRequestUrl = function () {
    return "https://assessment.ksensetech.com/api/submit-assessment";
};
const tryRequest = function (request, retries, msDelay = 0) {
    if (retries < 0) {
        return failedRequest();
    }
    return delay(msDelay).then(() => {
        return fetch(request).then(result => result.json()).then(result => {
            if (!result.error)
                return result;
            console.log("Error occurred during request: " + result.error + ". "
                + `${retries !== null && retries !== void 0 ? retries : 0} retr${retries == 1 ? "y" : "ies"} left.`);
            let retryMS = 0;
            if (retries && result.retry_after) {
                retryMS = Number(result.retry_after) * 1000;
                console.log(`Will retry after ${result.retry_after} seconds.`);
            }
            return (0, exports.tryRequest)(request, retries - 1, retryMS);
        });
    });
};
exports.tryRequest = tryRequest;
const delay = function (ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
};
const failedRequest = function () {
    return Promise.reject(new Error("All fetch attempts failed."));
};
//# sourceMappingURL=usePatientAPI.js.map
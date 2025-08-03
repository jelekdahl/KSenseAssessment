"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitEvaluations = exports.evaluateAllPatients = void 0;
const usePatientAPI_1 = require("./usePatientAPI");
const evaluateAllPatients = function (apiKey) {
    let evalResults = {
        high_risk_patients: [],
        fever_patients: [],
        data_quality_issues: []
    };
    return (0, usePatientAPI_1.processPatients)(apiKey, (patients) => addEvalResults(patients, evalResults)).then(result => evalResults, reason => reason);
};
exports.evaluateAllPatients = evaluateAllPatients;
const submitEvaluations = function (apiKey, evalResults) {
    return (0, usePatientAPI_1.submitEvalResults)(apiKey, evalResults).then(result => result, reason => reason);
};
exports.submitEvaluations = submitEvaluations;
const addEvalResults = function (patients, results) {
    patients.forEach(patient => {
        if (high_Risk(patient))
            results.high_risk_patients.push(patient.patient_id);
        if (fever(patient))
            results.fever_patients.push(patient.patient_id);
        if (data_quality_issues(patient))
            results.data_quality_issues.push(patient.patient_id);
    });
};
const high_Risk = function (patient) {
    return (risk_BloodPressure(patient) + risk_Temperature(patient)
        + risk_Age(patient)) >= 4;
};
const fever = function (patient) {
    if (!valid_Temperature(patient))
        return false;
    let temperature = patient.temperature;
    if (typeof temperature !== "number")
        temperature = parseFloat(temperature);
    return (temperature >= 99.6);
};
const data_quality_issues = function (patient) {
    return !(valid_BloodPressure(patient) && valid_Temperature(patient)
        && valid_Age(patient));
};
const risk_BloodPressure = function (patient) {
    if (!valid_BloodPressure(patient))
        return 0;
    let [systolic, diastolic] = patient.blood_pressure.split("/").map((str) => parseInt(str));
    if (systolic >= 140 || diastolic >= 90)
        return 3; //Stage 2
    if (systolic >= 130 || diastolic >= 80)
        return 2; //Stage 1
    if (systolic >= 120)
        return 1; //Elevated
    return 0;
};
const risk_Temperature = function (patient) {
    if (!valid_Temperature(patient))
        return 0;
    let temperature = patient.temperature;
    if (typeof temperature !== "number")
        temperature = parseFloat(temperature);
    if (temperature >= 101)
        return 2;
    if (temperature >= 99.6)
        return 1;
    return 0;
};
const risk_Age = function (patient) {
    if (!valid_Age(patient))
        return 0;
    let age = patient.age;
    if (typeof age !== "number")
        age = parseFloat(age);
    if (age > 65)
        return 2;
    if (age >= 40)
        return 1;
    return 0;
};
const valid_BloodPressure = function (patient) {
    let bloodPressure = patient.blood_pressure;
    if (!bloodPressure)
        return false;
    return (isString(bloodPressure) && /^\d+\/\d+$/.test(bloodPressure));
};
const valid_Temperature = function (patient) {
    let temperature = patient.temperature;
    if (typeof temperature === "number")
        return true;
    if (!temperature)
        return false;
    return (isString(temperature) && /^\d+\.\d+$/.test(temperature));
};
const valid_Age = function (patient) {
    let age = patient.age;
    if (typeof age === "number")
        return true;
    if (!age)
        return false;
    return (isString(age) && /^\d+$/.test(age));
};
const isString = function (value) {
    return (typeof value === "string" || (value instanceof String));
};
//# sourceMappingURL=evalPatient.js.map
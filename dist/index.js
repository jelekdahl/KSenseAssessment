"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const evalPatient_1 = require("./evalPatient");
const apiKey = "ak_df3f63cd42fd78707f39403164701cdf072653eee17843e7";
(0, evalPatient_1.evaluateAllPatients)(apiKey).then(result => {
    console.log(result);
    (0, evalPatient_1.submitEvaluations)(apiKey, result).then(result => {
        console.log(result);
        console.log("Execution complete.");
    }, reason => {
        console.log("Error during submission.");
        console.log(reason);
    });
}, reason => {
    console.log("Error during evaluation.");
    console.log(reason);
});
//# sourceMappingURL=index.js.map
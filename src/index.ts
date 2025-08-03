import { evaluateAllPatients, submitEvaluations } from "./evalPatient";

const apiKey = "ak_df3f63cd42fd78707f39403164701cdf072653eee17843e7";

evaluateAllPatients(apiKey).then(
  result => {
    console.log(result);
    submitEvaluations(apiKey, result).then(
      result => {
        console.log(result);
        console.log("Execution complete.");
      },
      reason => {
        console.log("Error during submission.");
        console.log(reason);
      }
    );
  },
  reason => {
    console.log("Error during evaluation.");
    console.log(reason);
  }
);
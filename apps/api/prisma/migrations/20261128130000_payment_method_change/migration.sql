-- A shop may switch between QR and bank transfer on a pending payment before sending it for review.
GRANT UPDATE ("method") ON "plan_change_requests" TO "modaflow_app";

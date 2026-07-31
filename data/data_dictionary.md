# Data Dictionary — Customer Churn Dataset

**Source:** `data/customer_churn.csv`
**Rows:** 500 | **Columns:** 9 | **Missing values:** 0 | **Duplicate CustomerIDs:** 0

| Column | Type | Description | Values / Range |
|---|---|---|---|
| CustomerID | string | Unique customer identifier | C00001–C00500 |
| Tenure | int | Months as a customer | 1–71 |
| MonthlyCharges | int | Monthly bill amount (currency units) | 20–199 |
| TotalCharges | int | Cumulative charges to date | 159–7992 |
| Contract | categorical | Contract type | Month-to-month, One year, Two year |
| PaymentMethod | categorical | Billing payment method | Credit Card, Electronic Check, Bank Transfer |
| PaperlessBilling | categorical | Opted into paperless billing | Yes, No |
| SeniorCitizen | binary | Senior citizen flag | 0, 1 |
| Churn | binary (target) | Customer churned | 0 = retained, 1 = churned |

## Known data quality notes
- **Class imbalance:** only 10.6% of customers churned (53/500). This rules out accuracy as the primary evaluation metric — a model predicting "no churn" for everyone would already score 89.4% accuracy while being useless. Recall, precision, F1, and ROC-AUC on the churn class are the metrics that matter.
- **TotalCharges vs. Tenure × MonthlyCharges:** not a perfect product (real-world billing has partial months, discounts, etc.) — treated as a genuine independent feature, not derived.
- **No timestamp/date field** — this is a snapshot, not a time series, so churn is modeled as a point-in-time classification problem, not survival analysis. That's a limitation worth stating explicitly in the business report: the model tells you *who* is at risk, not *when* they'll leave.

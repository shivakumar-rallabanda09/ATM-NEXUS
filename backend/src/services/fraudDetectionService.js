const calculateFraudScore = ({
    amount,
    transactionCount,
    differentLocation
}) => {
    let score = 0;

    // 1. High transaction amount
    if (amount >= 50000) {
        score += 50;
    } else if (amount >= 20000) {
        score += 30;
    } else if (amount >= 10000) {
        score += 15;
    }

    // 2. Frequent transactions
    if (transactionCount >= 5) {
        score += 30;
    } else if (transactionCount >= 3) {
        score += 15;
    }

    // 3. Different ATM location
    if (differentLocation) {
        score += 20;
    }

    // Maximum score = 100
    if (score > 100) {
        score = 100;
    }

    // Decision
    let decision;

    if (score >= 70) {
        decision = "BLOCKED";
    } else if (score >= 40) {
        decision = "ALERT";
    } else {
        decision = "APPROVED";
    }

    return {
        fraudScore: score,
        decision
    };
};

module.exports = {
    calculateFraudScore
};

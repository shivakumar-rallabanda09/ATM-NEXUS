/* =========================================================
   ATM NEXUS
   Complete Frontend JavaScript
   Compatible with the original/past UI
   ========================================================= */

const API_BASE = "http://localhost:5001/api";

/* =========================================================
   START
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    setupLogin();
    setupRegister();
    setupLogout();
    setupPasswordToggle();
    setupNavigation();

    updateUserDetails();

});


/* =========================================================
   LOGIN
   ========================================================= */

function setupLogin() {

    const form = document.getElementById("loginForm");

    if (!form) return;

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const emailInput =
            document.getElementById("user");

        const passwordInput =
            document.getElementById("pass");

        if (!emailInput || !passwordInput) {
            console.error("Login fields not found.");
            return;
        }

        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;

        if (!email || !password) {

            showMessage(
                "Please enter your email and password.",
                "error"
            );

            return;
        }

        const button =
            form.querySelector("button[type='submit']");

        const oldText =
            button ? button.innerHTML : "";

        if (button) {

            button.disabled = true;
            button.innerHTML = "Signing in...";

        }

        try {

            const response = await fetch(
                `${API_BASE}/auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data =
                await response.json();

            console.log(
                "Login response:",
                data
            );

            if (!response.ok) {

                throw new Error(
                    data.message ||
                    data.error ||
                    "Login unsuccessful"
                );

            }

            /* Save JWT */

            if (data.token) {

                localStorage.setItem(
                    "atmNexusToken",
                    data.token
                );

            }

            /* Save user */

            const user =

                data.user ||
                data.userData ||
                {
                    email: email
                };

            localStorage.setItem(
                "atmNexusUser",
                JSON.stringify(user)
            );

            /* Success */

            showMessage(
                "Login successful.",
                "success"
            );

            setTimeout(function () {

                window.location.href =
                    "dashboard.html";

            }, 700);

        }

        catch (error) {

            console.error(
                "Login error:",
                error
            );

            showMessage(
                error.message ||
                "Login failed.",
                "error"
            );

        }

        finally {

            if (button) {

                button.disabled = false;
                button.innerHTML = oldText;

            }

        }

    });

}


/* =========================================================
   REGISTER
   ========================================================= */

function setupRegister() {

    const form =
        document.getElementById("registerForm");

    if (!form) return;

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        /* -----------------------------------------
           OLD / ORIGINAL ATM NEXUS FIELD IDs
           ----------------------------------------- */

        const nameInput =
            document.getElementById("registerName");

        const emailInput =
            document.getElementById("registerUser");

        const passwordInput =
            document.getElementById("registerPass");

        const confirmInput =
            document.getElementById("confirmPass");

        if (
            !nameInput ||
            !emailInput ||
            !passwordInput ||
            !confirmInput
        ) {

            console.error(
                "Registration fields not found."
            );

            showMessage(
                "Registration form fields are missing.",
                "error"
            );

            return;
        }

        const name =
            nameInput.value.trim();

        const email =
            emailInput.value.trim();

        const password =
            passwordInput.value;

        const confirmPassword =
            confirmInput.value;


        /* -----------------------------------------
           VALIDATION
           ----------------------------------------- */

        if (
            !name ||
            !email ||
            !password ||
            !confirmPassword
        ) {

            showMessage(
                "Please fill in all fields.",
                "error"
            );

            return;
        }


        if (password.length < 6) {

            showMessage(
                "Password must contain at least 6 characters.",
                "error"
            );

            return;
        }


        if (password !== confirmPassword) {

            showMessage(
                "Passwords do not match.",
                "error"
            );

            return;
        }


        /* -----------------------------------------
           EMAIL CHECK
           ----------------------------------------- */

        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            return;
        }


        /* -----------------------------------------
           BUTTON
           ----------------------------------------- */

        const button =
            form.querySelector(
                "button[type='submit']"
            );

        const oldText =
            button ? button.innerHTML : "";

        if (button) {

            button.disabled = true;
            button.innerHTML =
                "Creating Account...";

        }


        /* -----------------------------------------
           SEND TO BACKEND
           ----------------------------------------- */

        try {

            console.log(
                "Sending registration request..."
            );

            const response =
                await fetch(
                    `${API_BASE}/auth/register`,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            name: name,

                            email: email,

                            password: password

                        })
                    }
                );


            /* -----------------------------------------
               READ RESPONSE SAFELY
               ----------------------------------------- */

            const contentType =
                response.headers.get(
                    "content-type"
                );

            let data;

            if (
                contentType &&
                contentType.includes(
                    "application/json"
                )
            ) {

                data =
                    await response.json();

            }

            else {

                const text =
                    await response.text();

                console.error(
                    "Backend returned:",
                    text
                );

                throw new Error(
                    "Server returned an invalid response."
                );

            }


            console.log(
                "Registration response:",
                data
            );


            /* -----------------------------------------
               ERROR
               ----------------------------------------- */

            if (!response.ok) {

                throw new Error(

                    data.message ||
                    data.error ||
                    "Account creation failed."

                );

            }


            /* -----------------------------------------
               SUCCESS
               ----------------------------------------- */

            showMessage(
                "Account created successfully!",
                "success"
            );


            form.reset();


            /* Go to login */

            setTimeout(function () {

                window.location.href =
                    "login.html";

            }, 1000);

        }


        catch (error) {

            console.error(
                "Registration error:",
                error
            );

            showMessage(
                error.message ||
                "Unable to create account.",
                "error"
            );

        }


        finally {

            if (button) {

                button.disabled = false;
                button.innerHTML = oldText;

            }

        }

    });

}


/* =========================================================
   PASSWORD SHOW / HIDE
   ========================================================= */

function setupPasswordToggle() {

    const buttons =
        document.querySelectorAll(
            ".password-toggle, #togglePassword, [data-password-toggle]"
        );

    buttons.forEach(function (button) {

        button.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                let input;

                const target =
                    button.dataset.target;

                if (target) {

                    input =
                        document.getElementById(
                            target
                        );

                }

                if (!input) {

                    input =
                        button.parentElement.querySelector(
                            "input"
                        );

                }

                if (!input) return;

                if (
                    input.type ===
                    "password"
                ) {

                    input.type = "text";

                    button.textContent = "◉";

                }

                else {

                    input.type = "password";

                    button.textContent = "◌";

                }

            }
        );

    });

}


/* =========================================================
   LOGOUT
   ========================================================= */

function setupLogout() {

    const buttons =
        document.querySelectorAll(
            "#logoutBtn, .logout-btn, [data-action='logout']"
        );

    buttons.forEach(function (button) {

        button.addEventListener(
            "click",
            function (event) {

                event.preventDefault();

                localStorage.removeItem(
                    "atmNexusToken"
                );

                localStorage.removeItem(
                    "atmNexusUser"
                );

                window.location.href =
                    "login.html";

            }
        );

    });

}


/* =========================================================
   NAVIGATION
   ========================================================= */

function setupNavigation() {

    const links =
        document.querySelectorAll(
            ".nav-link, .sidebar-link, [data-page-link]"
        );

    links.forEach(function (link) {

        link.addEventListener(
            "click",
            function (event) {

                const target =
                    link.dataset.pageLink ||
                    link.getAttribute("href");

                if (!target) return;

                if (
                    target.startsWith("#") ||
                    target.startsWith("javascript:")
                ) {

                    return;

                }

                /*
                 * Let normal HTML links work.
                 * This keeps the original project
                 * navigation intact.
                 */

            }
        );

    });

}


/* =========================================================
   USER INFORMATION
   ========================================================= */

function updateUserDetails() {

    const storedUser =
        localStorage.getItem(
            "atmNexusUser"
        );

    if (!storedUser) return;

    let user;

    try {

        user =
            JSON.parse(storedUser);

    }

    catch {

        return;

    }

    const name =
        user.name ||
        user.username ||
        user.email ||
        "ATM User";

    const email =
        user.email ||
        "";


    document.querySelectorAll(
        "#userName, .user-name, [data-user-name]"
    ).forEach(function (element) {

        element.textContent =
            name;

    });


    document.querySelectorAll(
        "#userEmail, .user-email, [data-user-email]"
    ).forEach(function (element) {

        element.textContent =
            email;

    });

}


/* =========================================================
   MESSAGE
   ========================================================= */

function showMessage(
    message,
    type = "info"
) {

    /*
     * Use existing message elements
     * if the old UI has them.
     */

    let box =
        document.getElementById(
            "registerMsg"
        ) ||
        document.getElementById(
            "loginMsg"
        ) ||
        document.getElementById(
            "messageBox"
        );


    if (!box) {

        box =
            document.createElement(
                "div"
            );

        box.id =
            "messageBox";

        document.body.appendChild(
            box
        );

    }


    box.textContent =
        message;

    box.className =
        `message-box ${type}`;

    box.style.display =
        "block";


    /*
     * Don't show a big alert.
     * Keep it compatible with
     * the original clean UI.
     */

    clearTimeout(
        window.atmNexusMessageTimer
    );

    window.atmNexusMessageTimer =
        setTimeout(function () {

            box.style.display =
                "none";

        }, 3500);

}


/* =========================================================
   AUTH CHECK
   ========================================================= */

function checkAuthentication() {

    const token =
        localStorage.getItem(
            "atmNexusToken"
        );

    const page =
        window.location.pathname
            .toLowerCase();


    const publicPage =
        page.includes("login") ||
        page.includes("register") ||
        page.endsWith("/");


    if (
        !token &&
        !publicPage
    ) {

        window.location.href =
            "login.html";

        return false;

    }

    return true;

}


/* =========================================================
   ATM NEXUS DATA
   ========================================================= */

let transactions = [

    {
        id: "TX1028",
        date: "03 Sep, 08:42 PM",
        atm: "ATM-HYD-104",
        type: "Withdrawal",
        amount: 2000,
        risk: 18,
        decision: "Approved"
    },

    {
        id: "TX1027",
        date: "03 Sep, 06:15 PM",
        atm: "ATM-HYD-221",
        type: "Withdrawal",
        amount: 5000,
        risk: 26,
        decision: "Approved"
    },

    {
        id: "TX1026",
        date: "03 Sep, 04:11 PM",
        atm: "ATM-HYD-109",
        type: "Transfer",
        amount: 12000,
        risk: 64,
        decision: "Alerted"
    },

    {
        id: "TX1025",
        date: "03 Sep, 01:28 PM",
        atm: "ATM-HYD-087",
        type: "Withdrawal",
        amount: 25000,
        risk: 91,
        decision: "Blocked"
    }

];


/* =========================================================
   DASHBOARD STATISTICS
   ========================================================= */

function updateDashboardStats() {

    const total =
        document.getElementById(
            "totalTransactions"
        );

    const approved =
        document.getElementById(
            "approvedTransactions"
        );

    const alerts =
        document.getElementById(
            "alertTransactions"
        );

    const blocked =
        document.getElementById(
            "blockedTransactions"
        );


    if (total) {

        total.textContent =
            transactions.length;

    }


    if (approved) {

        approved.textContent =
            transactions.filter(
                function (item) {

                    return item.decision ===
                        "Approved";

                }
            ).length;

    }


    if (alerts) {

        alerts.textContent =
            transactions.filter(
                function (item) {

                    return item.decision ===
                        "Alerted";

                }
            ).length;

    }


    if (blocked) {

        blocked.textContent =
            transactions.filter(
                function (item) {

                    return item.decision ===
                        "Blocked";

                }
            ).length;

    }

}


/* =========================================================
   TRANSACTION SEARCH
   ========================================================= */

function setupTransactionSearch() {

    const search =
        document.getElementById(
            "transactionSearch"
        );

    if (!search) return;

    search.addEventListener(
        "input",
        function () {

            const value =
                search.value
                    .toLowerCase()
                    .trim();


            const filtered =
                transactions.filter(
                    function (transaction) {

                        return (

                            transaction.id
                                .toLowerCase()
                                .includes(value)

                            ||

                            transaction.atm
                                .toLowerCase()
                                .includes(value)

                            ||

                            transaction.type
                                .toLowerCase()
                                .includes(value)

                            ||

                            transaction.decision
                                .toLowerCase()
                                .includes(value)

                        );

                    }
                );


            renderTransactions(
                filtered
            );

        }
    );

}


/* =========================================================
   TRANSACTIONS TABLE
   ========================================================= */

function renderTransactions(
    list = transactions
) {

    const tbody =
        document.getElementById(
            "transactionTableBody"
        );

    if (!tbody) return;

    tbody.innerHTML = "";


    if (!list.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="7">
                    No transactions found.
                </td>
            </tr>
        `;

        return;

    }


    list.forEach(
        function (transaction) {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>
                    #${escapeHTML(
                        transaction.id
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        transaction.date
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        transaction.atm
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        transaction.type
                    )}
                </td>

                <td>
                    ₹${Number(
                        transaction.amount
                    ).toLocaleString("en-IN")}
                </td>

                <td>
                    ${transaction.risk}
                </td>

                <td>
                    ${escapeHTML(
                        transaction.decision
                    )}
                </td>

            `;


            tbody.appendChild(
                row
            );

        }
    );

}


/* =========================================================
   ESCAPE HTML
   ========================================================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   INITIAL DASHBOARD
   ========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        updateDashboardStats();

        setupTransactionSearch();

        renderTransactions();

    }
);


/* =========================================================
   GLOBAL ATM NEXUS OBJECT
   ========================================================= */

window.ATM_NEXUS = {

    transactions: transactions,

    showMessage: showMessage,

    updateDashboardStats:
        updateDashboardStats,

    renderTransactions:
        renderTransactions

};
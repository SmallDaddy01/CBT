const API_URL = 'http://localhost:1000';

// Utility function to handle errors
function handleError(error) {
    if (error.response && error.response.data && error.response.data.message) {
        alert(error.response.data.message);  // Specific error message from the server
    } else {
        alert(error.message);  // General error message
    }
}

// Function to set user data in the dashboard
function setUserData() {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
        document.getElementById('user-name').textContent = user.name;
    }
}

document.getElementById('login-btn').addEventListener('click', login);
document.getElementById('register-btn').addEventListener('click', register);

// Register function
async function register() {
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    if (!name || !email || !password || !role) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await axios.post(`${API_URL}/api/register`, {
            name,
            email,
            password,
            role
        });
        alert(response.data.message);
        window.location.href = 'login.html';  // Redirect after successful registration
    } catch (error) {
        handleError(error);
    }
}

// Login function
async function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await axios.post(`${API_URL}/api/login`, { email, password });
        const { user } = response.data;

        // Store user info in localStorage
        localStorage.setItem('user', JSON.stringify(user));
        alert('Login successful');
        window.location.href = 'dashboard.html';
    } catch (error) {
        handleError(error);
    }
}

// Logout functionality
document.getElementById('logout-btn')?.addEventListener('click', () => {
    localStorage.removeItem('user');
    window.location.href = 'login.html';
});

// Load user data on dashboard
if (document.getElementById('user-name')) {
    setUserData();
}

document.addEventListener('DOMContentLoaded', () => {
    // Create Test function
    document.getElementById('create-test-btn')?.addEventListener('click', async () => {
        const title = document.getElementById('test-title').value;
        const timeLimit = document.getElementById('time-limit').value;

        try {
            const response = await axios.post(`${API_URL}/tests/createTest`, { title, timeLimit });
            alert('Test created successfully');
            window.location.href = 'dashboard.html';
        } catch (error) {
            handleError(error);
        }
    });

    // Add Question function
    document.getElementById('add-question-btn')?.addEventListener('click', async () => {
        const questionText = document.getElementById('question-text').value;
        const option1 = document.getElementById('option1').value;
        const option2 = document.getElementById('option2').value;
        const option3 = document.getElementById('option3').value;
        const option4 = document.getElementById('option4').value;
        const correctOption = document.getElementById('correct-option').value;
        const points = document.getElementById('points').value;

        try {
            const response = await axios.post(`${API_URL}/questions/addQuestionToTest`, {
                questionText,
                options: [option1, option2, option3, option4],
                correctOption,
                points
            });
            alert('Question added successfully');
            window.location.href = 'dashboard.html';
        } catch (error) {
            handleError(error);
        }
    });

    // Load and take a test
    const takeTestForm = document.getElementById('takeTestForm');
    const testContentDiv = document.getElementById('testContent');
    
    if (takeTestForm) {
        takeTestForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const testId = document.getElementById('testId').value;

            if (!testId) {
                testContentDiv.textContent = 'Please enter a test ID';
                return;
            }

            try {
                const response = await axios.get(`${API_URL}/tests/${testId}`, { withCredentials: true });
                const test = response.data;

                let content = `<h2>${test.title}</h2><ul>`;
                test.questions.forEach((q, index) => {
                    content += `<li><strong>${q.questionText}</strong><ul>`;
                    q.options.forEach((option, i) => {
                        content += `<li><input type="radio" name="question${index}" value="${i}">${option}</li>`;
                    });
                    content += `</ul></li>`;
                });
                content += `</ul><button id="submitTest">Submit Test</button>`;
                testContentDiv.innerHTML = content;

                document.getElementById('submitTest').addEventListener('click', async () => {
                    let answers = [];
                    test.questions.forEach((q, index) => {
                        const selectedOption = document.querySelector(`input[name="question${index}"]:checked`);
                        if (selectedOption) {
                            answers.push({
                                questionId: q._id,
                                selectedOption: parseInt(selectedOption.value)
                            });
                        }
                    });

                    try {
                        const submitResponse = await axios.post(`${API_URL}/tests/${testId}/submit`, { answers }, { withCredentials: true });
                        alert(`Test Submitted! Score: ${submitResponse.data.score}, Percentage: ${submitResponse.data.percentage}%`);
                    } catch (error) {
                        alert('Error submitting test');
                        handleError(error);
                    }
                });

            } catch (error) {
                testContentDiv.textContent = 'Error loading test';
                handleError(error);
            }
        });
    }
});

// Create moving elements
const elements = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
for (let i = 0; i < 20; i++) {
    const span = document.createElement('span');
    span.className = 'moving-element';
    span.textContent = elements.charAt(Math.floor(Math.random() * elements.length));
    span.style.left = `${Math.random() * 100}vw`;
    span.style.top = `${Math.random() * 100}vh`;
    span.style.color = `hsl(${Math.random() * 360}, 70%, 70%)`;
    span.style.animationDelay = `${Math.random() * 5}s`;
    document.body.appendChild(span);
}

let isHighContrast = false;
const gridSize = 2;
let grid = [];
let responses = [];
let correctCount = 0;
let incorrectCount = 0;
let currentQuestion = '';
let correctAnswer = '';
let subtopic = '';

function startGame(subject) {
    correctCount = 0;
    incorrectCount = 0;
    document.getElementById('subjectTitle').textContent = `${subject} Fun!`;
    const utterance = new SpeechSynthesisUtterance(`Welcome to ${subject} fun! Click the right answer.`);
    utterance.pitch = 1.5;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
    setupPuzzle(subject);
    document.getElementById('gameArea').style.display = 'block';
}

function setupPuzzle(subject) {
    const puzzleGrid = document.getElementById('puzzleGrid');
    puzzleGrid.innerHTML = '';
    grid = Array(gridSize).fill().map(() => Array(gridSize).fill(0));
    for (let i = 0; i < gridSize; i++) {
        for (let j = 0; j < gridSize; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.onclick = () => matchItem(i, j, subject);
            puzzleGrid.appendChild(cell);
        }
    }
    setQuestion(subject); // <-- Fix: set question before randomizing items
    randomizeItems(subject);
}

function setQuestion(subject) {
    const questionBox = document.getElementById('questionBox');
    if (!questionBox) {
        console.error('questionBox not found in DOM. Please check screenpage.html');
        return;
    }
    let subtopics;
    if (subject === 'ColorGame') {
        subtopics = ['Red', 'Blue', 'Green', 'Yellow'];
        subtopic = subtopics[Math.floor(Math.random() * subtopics.length)];
        currentQuestion = `Click the color: ${subtopic.toLowerCase()}`;
        correctAnswer = subtopic.toLowerCase();
    } else if (subject === 'ShapesGame') {
        subtopics = ['Circle', 'Square', 'Triangle', 'Rectangle'];
        subtopic = subtopics[Math.floor(Math.random() * subtopics.length)];
        currentQuestion = `Click the shape: ${subtopic.toLowerCase()}`;
        correctAnswer = subtopic.toLowerCase();
    } else {
        subtopics = {
            'English': ['Colors', 'PastTense'],
            'Maths': ['Shapes', 'Addition'],
            'Science': ['Numbers', 'Animals'],
            'Geography': ['Random', 'Countries']
        };
        subtopic = subtopics[subject][Math.floor(Math.random() * subtopics[subject].length)];
        switch (subtopic) {
            case 'Colors':
                currentQuestion = 'Click the color: red';
                correctAnswer = 'red';
                break;
            case 'PastTense':
                currentQuestion = 'Click the past tense of walk';
                correctAnswer = 'walked';
                break;
            case 'Shapes':
                currentQuestion = 'Click the shape: circle';
                correctAnswer = 'circle';
                break;
            case 'Addition':
                currentQuestion = 'Click the answer for 2 + 1';
                correctAnswer = '3';
                break;
            case 'Numbers':
                currentQuestion = 'Click the number: two';
                correctAnswer = 'two';
                break;
            case 'Animals':
                currentQuestion = 'Click the animal: dog';
                correctAnswer = 'dog';
                break;
            case 'Random':
                const randomTasks = ['Click the color: blue', 'Click the shape: square', 'Click the number: three'];
                currentQuestion = randomTasks[Math.floor(Math.random() * randomTasks.length)];
                correctAnswer = currentQuestion.split(': ')[1];
                break;
            case 'Countries':
                currentQuestion = 'Click the country: India';
                correctAnswer = 'India';
                break;
            default:
                currentQuestion = 'Click something!';
                correctAnswer = 'default';
                console.warn('Unknown subtopic:', subtopic);
        }
    }
    questionBox.textContent = currentQuestion;
    questionBox.style.display = 'block';
    console.log('Set question:', currentQuestion);
}

function randomizeItems(subject) {
    const cells = document.getElementsByClassName('cell');
    let items;
    if (subject === 'ColorGame') {
        items = ['red', 'blue', 'green', 'yellow'];
    } else if (subject === 'ShapesGame') {
        items = ['circle', 'square', 'triangle', 'rectangle'];
    } else {
        const options = {
            'Colors': ['red', 'blue'],
            'PastTense': ['walk', 'walked', 'run'],
            'Shapes': ['circle', 'square'],
            'Addition': ['1', '2', '3'],
            'Numbers': ['two', 'three'],
            'Animals': ['cat', 'dog', 'bird'],
            'Random': ['blue', 'square', 'three'],
            'Countries': ['USA', 'India', 'China']
        };
        items = options[subtopic];
    }
    for (let i = 0; i < cells.length; i++) {
        const randomItem = items[Math.floor(Math.random() * items.length)];
        cells[i].textContent = randomItem;
        cells[i].className = `cell ${randomItem}`;
        cells[i].style.backgroundColor = (subject === 'ColorGame' ? randomItem : (subtopic === 'Colors' || subtopic === 'Shapes' || subtopic === 'Numbers' || subtopic === 'Random') ? '' : '#fff');
        cells[i].dataset.correct = (randomItem === correctAnswer).toString();
    }
    console.log('Cells setup:', Array.from(cells).map(cell => ({ text: cell.textContent, correct: cell.dataset.correct })));
}

function matchItem(i, j, subject) {
    const cells = document.getElementsByClassName('cell');
    const index = i * gridSize + j;
    if (index < cells.length) {
        const cell = cells[index];
        const isCorrect = cell.dataset.correct === 'true';
        if (isCorrect) {
            cell.classList.add('correct');
            correctCount++;
            const utterance = new SpeechSynthesisUtterance('Yay! You got it right!');
            utterance.pitch = 1.5;
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        } else {
            cell.classList.add('incorrect');
            incorrectCount++;
            const utterance = new SpeechSynthesisUtterance('Oops! Try again.');
            utterance.pitch = 1.5;
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        }
        responses.push(`Child matched: ${cell.textContent} (Correct: ${isCorrect}) at ${new Date().toLocaleTimeString()}`);
        checkWin();
    }
}

function checkWin() {
    const cells = document.getElementsByClassName('cell');
    let allMatched = true;
    for (let cell of cells) {
        if (!cell.classList.contains('correct') && !cell.classList.contains('incorrect')) allMatched = false;
    }
    if (allMatched) {
        const utterance = new SpeechSynthesisUtterance('Great job! You finished!');
        utterance.pitch = 1.5;
        utterance.rate = 0.9;
        window.speechSynthesis.speak(utterance);
        document.getElementById('gameArea').style.display = 'none';
        document.getElementById('nextScreen').style.display = 'block';
    }
}

function nextScreen() {
    document.getElementById('gameArea').style.display = 'none';
    document.getElementById('nextScreen').style.display = 'block';
}

function restartGame() {
    document.getElementById('nextScreen').style.display = 'none';
    const subject = document.getElementById('subjectTitle').textContent.replace(' Fun!', '');
    startGame(subject);
}

function endGame() {
    document.getElementById('nextScreen').style.display = 'none';
    document.getElementById('gameArea').style.display = 'none';
}

function toggleContrast() {
    isHighContrast = !isHighContrast;
    document.body.style.background = isHighContrast ? '#000' : 'linear-gradient(45deg, #ff6f61, #6b48ff, #ffcc00)';
    document.body.style.color = isHighContrast ? '#fff' : '#000';
    const buttons = document.getElementsByClassName('button');
    for (let button of buttons) {
        button.style.background = isHighContrast ? '#ff4444' : 'linear-gradient(45deg, #ff4444, #ffbb33)';
    }
    const cells = document.getElementsByClassName('cell');
    for (let cell of cells) {
        cell.style.backgroundColor = isHighContrast ? '#fff' : '';
        cell.style.color = isHighContrast ? '#000' : '#fff';
    }
    document.getElementById('questionBox').style.backgroundColor = isHighContrast ? '#fff' : '#fff';
    document.getElementById('questionBox').style.color = isHighContrast ? '#000' : '#000';
}

function showTeacherView() {
    const responsesList = document.getElementById('responsesList');
    responsesList.innerHTML = '';
    responses.forEach(response => {
        const li = document.createElement('li');
        li.textContent = response;
        responsesList.appendChild(li);
    });
    document.getElementById('teacherView').style.display = 'block';
    document.getElementById('gameArea').style.display = 'none';
    document.getElementById('nextScreen').style.display = 'none';
    document.getElementById('rewardPage').style.display = 'none';
}

function hideTeacherView() {
    document.getElementById('teacherView').style.display = 'none';
}

function showRewardPage() {
    const performanceText = document.getElementById('performanceText');
    const totalAttempts = correctCount + incorrectCount;
    const scorePercentage = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0;
    performanceText.innerHTML = `Awesome!<br>Right Answers: ${correctCount}<br>Wrong Answers: ${incorrectCount}<br>Your Score: ${scorePercentage}%`;
    document.getElementById('rewardPage').style.display = 'block';
    document.getElementById('nextScreen').style.display = 'none';
}

function hideRewardPage() {
    document.getElementById('rewardPage').style.display = 'none';
    document.getElementById('nextScreen').style.display = 'block';
}

function readQuestion() {
    const utterance = new SpeechSynthesisUtterance(currentQuestion);
    utterance.pitch = 1.5;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
}
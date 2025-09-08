const questions = [
    { question: 'Build an action list', answer: false },
    { question: 'Change a merch control', answer: true },
    { question: 'Move shelves up and down on templates', answer: true },
    { question: 'Validate PG Errors', answer: false },
    { question: 'Copy action lists to other templates', answer: false },
    { question: 'Promote planograms', answer: true },
    { question: 'Check stock in DC before promotion', answer: true },
    { question: 'Change the dimensions of products', answer: true },
    { question: 'Build rules to move products up and down', answer: false },
    { question: 'Test generate in Space Planning', answer: false }
];

const cardStack = document.getElementById('card-stack');
const quizFeedback = document.getElementById('quiz-feedback');

let currentCardIndex = 0;
let score = 0;
let isDragging = false;
let startX = 0;
let currentX = 0;
let currentCard = null;

const maxSwipeDistance = 150;

function createCard(questionData, index) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.innerHTML = `
        <div class="card-content">
            <p class="question-text">${questionData.question}</p>
        </div>
    `;
    card.dataset.answer = questionData.answer;
    card.dataset.index = index;
    
    if (index === 0) {
        card.classList.add('active');
    }

    cardStack.appendChild(card);
    return card;
}

function loadCards() {
    questions.forEach((q, index) => {
        createCard(q, index);
    });
    currentCard = cardStack.children[currentCardIndex];
}

function onDragStart(e) {
    if (!currentCard || !currentCard.classList.contains('active')) return;

    isDragging = true;
    startX = e.clientX || e.touches[0].clientX;
    currentCard.style.transition = 'none';
    currentCard.style.cursor = 'grabbing';
    quizFeedback.textContent = '';
}

function onDragMove(e) {
    if (!isDragging || !currentCard) return;
    currentX = e.clientX || e.touches[0].clientX;
    let diffX = currentX - startX;
    
    if (diffX > maxSwipeDistance) diffX = maxSwipeDistance;
    if (diffX < -maxSwipeDistance) diffX = -maxSwipeDistance;
    
    const rotate = diffX / 20;

    currentCard.style.transform = `translateX(${diffX}px) rotate(${rotate}deg)`;
    currentCard.style.opacity = 1 - (Math.abs(diffX) / 200);
}

function onDragEnd(e) {
    if (!isDragging || !currentCard) return;
    isDragging = false;
    currentCard.style.cursor = 'grab';

    const endX = e.clientX || e.changedTouches[0].clientX;
    const diffX = endX - startX;
    const swipeThreshold = 50;

    currentCard.style.transition = 'transform 0.5s ease-out, opacity 0.5s ease-out';
    
    const isSwipeRight = diffX > 0;
    const correctAnswer = currentCard.dataset.answer === 'true';

    if (Math.abs(diffX) > swipeThreshold) {
        if ((isSwipeRight && correctAnswer) || (!isSwipeRight && !correctAnswer)) {
            // Correct swipe
            quizFeedback.textContent = 'Correct! ✅';
            quizFeedback.style.color = 'green';
            score++;

            currentCard.style.transform = `translateX(${isSwipeRight ? 500 : -500}px) rotate(${isSwipeRight ? 20 : -20}deg)`;
            
            // This setTimeout handles the card's animation and the next card's appearance
            setTimeout(() => {
                currentCard.style.opacity = '0';
                currentCard.classList.remove('active');
                currentCardIndex++;
                if (currentCardIndex < questions.length) {
                    currentCard = cardStack.children[currentCardIndex];
                    currentCard.classList.add('active');
                } else {
                    alert(`Quiz finished!`);
                }
            }, 500);

            // This separate setTimeout clears the feedback message after 1.5 seconds,
            // giving it a full second of visibility after the transition is complete.
            setTimeout(() => {
                quizFeedback.textContent = '';
            }, 1500);

        } else {
            // Incorrect swipe, reset the card
            quizFeedback.textContent = 'Try again. ❌';
            quizFeedback.style.color = 'red';
            currentCard.style.transform = 'translateX(0) rotate(0)';
            currentCard.style.opacity = '1';
            
            // Clear feedback after a short delay
            setTimeout(() => {
                quizFeedback.textContent = '';
            }, 1500);
        }
    } else {
        // Snap the card back if not swiped far enough
        currentCard.style.transform = 'translateX(0) rotate(0)';
        currentCard.style.opacity = '1';
    }
}

// Event listeners
cardStack.addEventListener('mousedown', onDragStart);
cardStack.addEventListener('mousemove', onDragMove);
cardStack.addEventListener('mouseup', onDragEnd);
cardStack.addEventListener('mouseleave', onDragEnd);
cardStack.addEventListener('touchstart', onDragStart);
cardStack.addEventListener('touchmove', onDragMove);
cardStack.addEventListener('touchend', onDragEnd);

// Initial load
loadCards();
/**
 * WORDLE CLONE - STUDENT IMPLEMENTATION
 * 
 * Complete the functions below to create a working Wordle game.
 * Each function has specific requirements and point values.
 * 
 * GRADING BREAKDOWN:
 * - Core Game Functions (60 points): initializeGame, handleKeyPress, submitGuess, checkLetter, updateGameState
 * - Advanced Features (30 points): updateKeyboardColors, processRowReveal, showEndGameModal, validateInput
 */

// ========================================
// CORE GAME FUNCTIONS (60 POINTS TOTAL)
// ========================================

/**
 * Initialize a new game
 * POINTS: 10
 * 
 * TODO: Complete this function to:
 * - Reset all game state variables
 * - Get a random word from the word list
 * - Clear the game board
 * - Hide any messages or modals
 */
function initializeGame() {
    // TODO: Reset game state variables
    currentWord = '';  // Set this to a random word
    currentGuess = '';
    currentRow = 0;
    gameOver = false;
    gameWon = false;
    currentWord = WordleWords.getRandomWord();
    resetBoard();
    hideModal();
}

/**
 * Handle keyboard input
 * POINTS: 15
 * 
 * TODO: Complete this function to:
 * - Process letter keys (A-Z)
 * - Handle ENTER key for word submission
 * - Handle BACKSPACE for letter deletion
 * - Update the display when letters are added/removed
 */
function handleKeyPress(key) {
    if (gameOver) {
        return;
    }
    // TODO: Handle letter keys (A-Z)
    // HINT: Use regex /^[A-Z]$/ to test if key is a letter
    // HINT: Check if currentGuess.length < WORD_LENGTH before adding
    // HINT: Use getTile() and updateTileDisplay() to show the letter
    if (key.match(/^[A-Z]$/)) {
        if (currentGuess.length < WORD_LENGTH) {
            currentGuess += key;
            updateTileDisplay(getTile(currentRow, currentGuess.length - 1), key);
        }
    // TODO: Handle ENTER key
    // HINT: Check if guess is complete using isGuessComplete()
    // HINT: Call submitGuess() if complete, show error message if not
    } else if (key === 'ENTER') {
        if (isGuessComplete(currentGuess)) {
            submitGuess();
        } else {
            showMessage('Error: Incomplete.');
        }
    // TODO: Handle BACKSPACE key  
    // HINT: Check if there are letters to remove
    // HINT: Clear the tile display and remove from currentGuess
    } else if (key === 'BACKSPACE') {
        if (currentGuess.length > 0) {
            currentGuess = currentGuess.substring(0, currentGuess.length - 1);
            updateTileDisplay(getTile(currentRow, currentGuess.length), '');
        }
    }
} 

/**
 * Submit and process a complete guess
 * POINTS: 20
 * 
 * TODO: Complete this function to:
 * - Validate the guess is a real word
 * - Check each letter against the target word
 * - Update tile colors and keyboard
 * - Handle win/lose conditions
 */
function submitGuess() {

    // TODO: Validate guess is complete
    // HINT: Use isGuessComplete()
    if (!isGuessComplete(currentGuess)) {
        showMessage('Error: Incomplete.');
        return;
    }

    // TODO: Validate guess is a real word
    // HINT: Use WordleWords.isValidWord()
    // HINT: Show error message and shake row if invalid
    if (!WordleWords.isValidWord(currentGuess)) {
        showMessage('Error: Invalid word.');
        shakeRow(currentRow);
        return;
    }

    // TODO: Check each letter and get results
    // HINT: Use checkLetter() for each position
    // HINT: Store results in an array
    results = [];
    for (let i = 0; i < currentGuess.length; i++) {
        results.push(checkLetter(currentGuess, i, currentWord));
    }

    // TODO: Update tile colors immediately
    // HINT: Loop through results and use setTileState()
    for (let i = 0; i < results.length; i++) {
        const tile = getTile(currentRow, i);
        setTileState(tile, results[i]);
    };
    
    // TODO: Update keyboard colors
    // HINT: Call updateKeyboardColors()
    updateKeyboardColors(currentGuess, results);

    // TODO: Check if guess was correct
    // HINT: Compare currentGuess with currentWord
    const isCorrect = currentGuess === currentWord;
    
    // TODO: Update game state
    // HINT: Call updateGameState()
    updateGameState(isCorrect);
    if (!gameOver) {
        currentRow++;
        currentGuess = '';
    }

    // TODO: Move to next row if game continues
    // HINT: Increment currentRow and reset currentGuess
}

/**
 * Check a single letter against the target word
 * POINTS: 10
 * 
 * TODO: Complete this function to:
 * - Return 'correct' if letter matches position exactly
 * - Return 'present' if letter exists but wrong position
 * - Return 'absent' if letter doesn't exist in target
 * - Handle duplicate letters correctly (this is the tricky part!)
 */
function checkLetter(guessLetter, position, targetWord) {
    // TODO: Convert inputs to uppercase for comparison
    const guess = getCurrentGuess();
    const target = targetWord.toUpperCase();
    const g = guess.split('');
    const t = target.split('');
    const states = Array(WORD_LENGTH).fill('absent');
    const counts = {};
    for (const ch of t) counts[ch] = (counts[ch] || 0) + 1;
    for (let i = 0; i < WORD_LENGTH; i++) {
        if (g[i] === t[i]) {
            states[i] = 'correct';
            counts[g[i]] -= 1;
        }
    }
    for (let i = 0; i < WORD_LENGTH; i++) {
        if (states[i] !== 'correct') {
            const ch = g[i];
            if ((counts[ch] || 0) > 0) {
                states[i] = 'present';
                counts[ch] -= 1;
            } else {
                states[i] = 'absent';
            }
        }
    }
    return states[position];
}

/**
 * Update game state after a guess
 * POINTS: 5
 * 
 * TODO: Complete this function to:
 * - Check if player won (guess matches target)
 * - Check if player lost (used all attempts)
 * - Show appropriate end game modal
 */
function updateGameState(isCorrect) {
    // TODO: Handle win condition
    // HINT: Set gameWon and gameOver flags, call showEndGameModal
    // TODO: Handle lose condition  
    // HINT: Check if currentRow >= MAX_GUESSES - 1
    if (isCorrect) {
        gameWon = true;
        gameOver = true;
        showEndGameModal(true, getTargetWord());
        return;
    }
    if (currentRow >= MAX_GUESSES - 1) {
        gameWon = false;
        gameOver = true;
        showEndGameModal(false, getTargetWord());
    }
}

// ========================================
// ADVANCED FEATURES (30 POINTS TOTAL)
// ========================================

/**
 * Update keyboard key colors based on guessed letters
 * POINTS: 10
 * 
 * TODO: Complete this function to:
 * - Update each key with appropriate color
 * - Maintain color priority (green > yellow > gray)
 * - Don't downgrade key colors
 */
function updateKeyboardColors(guess, results) {
    // TODO: Loop through each letter in the guess
    // TODO: Get the keyboard key element
    // HINT: Use document.querySelector with [data-key="LETTER"]
     // TODO: Apply color with priority system (handled by helper)
    for (let i = 0; i < WORD_LENGTH; i++) {
        const letter = guess[i];
        const state = results[i];
        updateKeyboardKey(letter, state);
    }
}

/**
 * Process row reveal (simplified - no animations needed)
 * POINTS: 5 (reduced from 15 since animations removed)
 * 
 * TODO: Complete this function to:
 * - Check if all letters were correct
 * - Trigger celebration if player won this round
 */
function processRowReveal(rowIndex, results) {
    // TODO: Check if all results are 'correct'
    // HINT: Use results.every() method
    // TODO: If all correct, trigger celebration
    // HINT: Use celebrateRow() function
    const allCorrect = results.every(r => r === 'correct');
    if (allCorrect) {
        celebrateRow(rowIndex);
    }
}

/**
 * Show end game modal with results
 * POINTS: 10
 * 
 * TODO: Complete this function to:
 * - Display appropriate win/lose message
 * - Show the target word
 * - Update game statistics
 */
function showEndGameModal(won, targetWord) {
    // TODO: Create appropriate message based on won parameter
    // HINT: For wins, include number of guesses used
    // HINT: For losses, reveal the target word

    // TODO: Update statistics
    // HINT: Use updateStats() function
    updateStats(won);

    // TODO: Show the modal
    // HINT: Use showModal() function
    const guessesUsed = won ? currentRow + 1 : 0;
    showModal(won, targetWord.toUpperCase(), guessesUsed);
}

/**
 * Validate user input before processing
 * POINTS: 5
 * 
 * TODO: Complete this function to:
 * - Check if game is over
 * - Validate letter keys (only if guess not full)
 * - Validate ENTER key (only if guess complete)
 * - Validate BACKSPACE key (only if letters to remove)
 */
function validateInput(key, currentGuess) {
    if (gameOver) return false;
    
    // TODO: Handle letter keys
    // HINT: Check if currentGuess.length < WORD_LENGTH
    if (/^[A-Z]$/.test(key)) {
        return currentGuess.length < WORD_LENGTH;
    }
    // TODO: Handle ENTER key
    // HINT: Check if currentGuess.length === WORD_LENGTH
    if (key === 'ENTER') {
        return currentGuess.length === WORD_LENGTH;
    }
    // TODO: Handle BACKSPACE key
    // HINT: Check if currentGuess.length > 0
    if (key === 'BACKSPACE') {
        return currentGuess.length > 0;
    }
    return false;
}

// ========================================
// DEBUGGING HELPERS (REMOVE BEFORE SUBMISSION)
// ========================================

// Uncomment these lines for debugging help:
// console.log('Current word:', currentWord);
// console.log('Current guess:', currentGuess);
// console.log('Current row:', currentRow);

console.log('Student implementation template loaded. Start implementing the functions above!'); 
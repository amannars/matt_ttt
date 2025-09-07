// Pirates of the Caribbean Tic Tac Toe Game Logic

class PirateTicTacToe {
    constructor() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X'; // X = Captain Jack (🏴‍☠️), O = Davy Jones (💀)
        this.gameActive = true;
        this.scores = { X: 0, O: 0 };
        this.playerNames = { X: 'Captain Jack', O: 'Davy Jones' };
        this.playerIcons = { X: '🏴‍☠️', O: '💀' };
        
        this.initializeGame();
    }

    initializeGame() {
        this.gameBoard = document.getElementById('gameBoard');
        this.gameStatus = document.getElementById('gameStatus');
        this.currentPlayerDisplay = document.getElementById('current-player');
        this.resetBtn = document.getElementById('resetBtn');
        this.scoreBtn = document.getElementById('scoreBtn');
        this.player1Score = document.getElementById('player1Score');
        this.player2Score = document.getElementById('player2Score');
        this.scoreboard = document.getElementById('scoreboard');

        this.attachEventListeners();
        this.updateDisplay();
        this.loadScores();
    }

    attachEventListeners() {
        // Add click listeners to cells
        this.gameBoard.addEventListener('click', (e) => {
            if (e.target.classList.contains('cell') && this.gameActive) {
                const index = parseInt(e.target.dataset.index);
                this.makeMove(index);
            }
        });

        // Reset button
        this.resetBtn.addEventListener('click', () => {
            this.resetGame();
            this.playSound('reset');
        });

        // Score toggle button
        this.scoreBtn.addEventListener('click', () => {
            this.toggleScoreboard();
        });

        // Add keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key >= '1' && e.key <= '9' && this.gameActive) {
                const index = parseInt(e.key) - 1;
                this.makeMove(index);
            } else if (e.key === 'r' || e.key === 'R') {
                this.resetGame();
            }
        });
    }

    makeMove(index) {
        if (this.board[index] !== '' || !this.gameActive) {
            return;
        }

        // Make the move
        this.board[index] = this.currentPlayer;
        const cell = document.querySelector(`[data-index="${index}"]`);
        cell.textContent = this.playerIcons[this.currentPlayer];
        cell.classList.add('taken');

        // Play sound effect
        this.playSound('move');

        // Check for win or tie
        if (this.checkWinner()) {
            this.gameActive = false;
            this.gameStatus.textContent = `🏆 ${this.playerNames[this.currentPlayer]} claims the treasure! 🏆`;
            this.gameStatus.classList.add('winner');
            this.scores[this.currentPlayer]++;
            this.saveScores();
            this.updateScoreDisplay();
            this.playSound('victory');
            this.celebrateWin();
        } else if (this.board.every(cell => cell !== '')) {
            this.gameActive = false;
            this.gameStatus.textContent = "⚓ The seas have claimed this battle - it's a tie! ⚓";
            this.playSound('tie');
        } else {
            // Switch players
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            this.updateDisplay();
        }
    }

    checkWinner() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
            [0, 4, 8], [2, 4, 6] // diagonals
        ];

        for (let pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.highlightWinningCells(pattern);
                return true;
            }
        }
        return false;
    }

    highlightWinningCells(pattern) {
        pattern.forEach(index => {
            const cell = document.querySelector(`[data-index="${index}"]`);
            cell.style.background = 'linear-gradient(145deg, #ffd700, #ffef94)';
            cell.style.boxShadow = '0 0 20px rgba(255, 215, 0, 0.8)';
        });
    }

    celebrateWin() {
        // Add celebration animation
        document.body.style.animation = 'celebration 2s ease-in-out';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 2000);

        // Add CSS for celebration animation if not exists
        if (!document.querySelector('#celebration-style')) {
            const style = document.createElement('style');
            style.id = 'celebration-style';
            style.textContent = `
                @keyframes celebration {
                    0%, 100% { filter: hue-rotate(0deg); }
                    25% { filter: hue-rotate(90deg); }
                    50% { filter: hue-rotate(180deg); }
                    75% { filter: hue-rotate(270deg); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    resetGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameActive = true;
        
        // Clear all cells
        document.querySelectorAll('.cell').forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('taken');
            cell.style.background = '';
            cell.style.boxShadow = '';
        });

        this.gameStatus.classList.remove('winner');
        this.updateDisplay();
    }

    updateDisplay() {
        this.currentPlayerDisplay.textContent = this.playerNames[this.currentPlayer] + "'s";
        if (this.gameActive) {
            this.gameStatus.textContent = "Choose your coordinates, ye scallywag!";
        }
    }

    toggleScoreboard() {
        const isVisible = this.scoreboard.style.display !== 'none';
        this.scoreboard.style.display = isVisible ? 'none' : 'block';
        this.scoreBtn.textContent = isVisible ? '📊 Show Treasure Count' : '❌ Hide Treasure Count';
    }

    updateScoreDisplay() {
        this.player1Score.textContent = this.scores.X;
        this.player2Score.textContent = this.scores.O;
    }

    saveScores() {
        localStorage.setItem('pirateScores', JSON.stringify(this.scores));
    }

    loadScores() {
        const savedScores = localStorage.getItem('pirateScores');
        if (savedScores) {
            this.scores = JSON.parse(savedScores);
            this.updateScoreDisplay();
        }
    }

    playSound(type) {
        // Create audio context for sound effects
        if (!this.audioContext) {
            try {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            } catch (e) {
                // Audio not supported, continue without sound
                return;
            }
        }

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        switch (type) {
            case 'move':
                oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                break;
            case 'victory':
                oscillator.frequency.setValueAtTime(523, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(659, this.audioContext.currentTime + 0.1);
                oscillator.frequency.setValueAtTime(784, this.audioContext.currentTime + 0.2);
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                break;
            case 'tie':
                oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
                gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
                break;
            case 'reset':
                oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                break;
        }

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new PirateTicTacToe();
    
    // Add some pirate flair messages
    const pirateMessages = [
        "Ahoy matey! Welcome aboard!",
        "Ready to sail the seven seas?",
        "May the best pirate win!",
        "Shiver me timbers, let's play!",
        "Batten down the hatches!"
    ];
    
    const randomMessage = pirateMessages[Math.floor(Math.random() * pirateMessages.length)];
    console.log(`🏴‍☠️ ${randomMessage} 🏴‍☠️`);
});

// Add some Easter eggs
document.addEventListener('keydown', (e) => {
    // Konami Code Easter Egg (Up, Up, Down, Down, Left, Right, Left, Right, B, A)
    if (!window.konamiSequence) window.konamiSequence = [];
    const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];
    
    window.konamiSequence.push(e.code);
    if (window.konamiSequence.length > konamiCode.length) {
        window.konamiSequence.shift();
    }
    
    if (window.konamiSequence.join(',') === konamiCode.join(',')) {
        alert('🏴‍☠️ Arrr! You found the secret pirate code! Extra treasure for ye! 🏴‍☠️');
        document.body.style.filter = 'hue-rotate(180deg)';
        setTimeout(() => {
            document.body.style.filter = '';
        }, 3000);
        window.konamiSequence = [];
    }
});

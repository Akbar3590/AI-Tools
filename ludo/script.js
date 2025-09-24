/**
 * Ludo Game - Complete Implementation
 * 
 * Configuration:
 * - AI Difficulty: Modify AI_DIFFICULTY constants below
 * - Game Settings: Adjust GAME_CONFIG for path length, timer, etc.
 * - Quick Match: Reduces path length for faster games
 * 
 * Features:
 * - 2-4 player support (human/AI)
 * - Complete Ludo rules implementation
 * - Responsive design with touch support
 * - Sound effects and animations
 * - Local storage for saves and settings
 * - Accessibility features
 */

// Game Configuration
const GAME_CONFIG = {
    BOARD_SIZE: 15,
    PLAYERS_MAX: 4,
    PIECES_PER_PLAYER: 4,
    PATH_LENGTH: 52,
    GOAL_LENGTH: 4,
    TURN_TIMER: 30,
    QUICK_MATCH_MULTIPLIER: 0.6
};

// AI Difficulty Settings
const AI_DIFFICULTY = {
    EASY: {
        randomness: 0.8,
        captureWeight: 0.2,
        safetyWeight: 0.1,
        progressWeight: 0.1
    },
    MEDIUM: {
        randomness: 0.4,
        captureWeight: 0.6,
        safetyWeight: 0.3,
        progressWeight: 0.4
    },
    HARD: {
        randomness: 0.1,
        captureWeight: 0.9,
        safetyWeight: 0.7,
        progressWeight: 0.8
    }
};

// Player Colors
const PLAYER_COLORS = ['red', 'blue', 'green', 'yellow'];

// Board Layout Mapping
const BOARD_LAYOUT = {
    // Home areas (6x6 squares in each corner)
    HOME_AREAS: {
        red: { startRow: 0, startCol: 0, endRow: 5, endCol: 5 },
        blue: { startRow: 0, startCol: 9, endRow: 5, endCol: 14 },
        green: { startRow: 9, startCol: 9, endRow: 14, endCol: 14 },
        yellow: { startRow: 9, startCol: 0, endRow: 14, endCol: 5 }
    },
    
    // Start positions (entry to main path)
    START_POSITIONS: {
        red: { row: 6, col: 1 },
        blue: { row: 1, col: 8 },
        green: { row: 8, col: 13 },
        yellow: { row: 13, col: 6 }
    },
    
    // Goal areas (final stretch)
    GOAL_AREAS: {
        red: [
            { row: 7, col: 1 }, { row: 7, col: 2 }, { row: 7, col: 3 }, { row: 7, col: 4 }
        ],
        blue: [
            { row: 1, col: 7 }, { row: 2, col: 7 }, { row: 3, col: 7 }, { row: 4, col: 7 }
        ],
        green: [
            { row: 7, col: 13 }, { row: 7, col: 12 }, { row: 7, col: 11 }, { row: 7, col: 10 }
        ],
        yellow: [
            { row: 13, col: 7 }, { row: 12, col: 7 }, { row: 11, col: 7 }, { row: 10, col: 7 }
        ]
    }
};

// Main path coordinates (clockwise around the board)
const MAIN_PATH = [
    // Bottom row (left to right)
    { row: 6, col: 1 }, { row: 6, col: 2 }, { row: 6, col: 3 }, { row: 6, col: 4 }, { row: 6, col: 5 }, { row: 6, col: 6 },
    // Turn up
    { row: 5, col: 6 }, { row: 4, col: 6 }, { row: 3, col: 6 }, { row: 2, col: 6 }, { row: 1, col: 6 }, { row: 0, col: 6 },
    // Top row (left to right)
    { row: 0, col: 7 }, { row: 0, col: 8 },
    // Blue start
    { row: 1, col: 8 }, { row: 2, col: 8 }, { row: 3, col: 8 }, { row: 4, col: 8 }, { row: 5, col: 8 }, { row: 6, col: 8 },
    // Turn right
    { row: 6, col: 9 }, { row: 6, col: 10 }, { row: 6, col: 11 }, { row: 6, col: 12 }, { row: 6, col: 13 }, { row: 6, col: 14 },
    // Right column (top to bottom)
    { row: 7, col: 14 }, { row: 8, col: 14 },
    // Green start
    { row: 8, col: 13 }, { row: 8, col: 12 }, { row: 8, col: 11 }, { row: 8, col: 10 }, { row: 8, col: 9 }, { row: 8, col: 8 },
    // Turn down
    { row: 9, col: 8 }, { row: 10, col: 8 }, { row: 11, col: 8 }, { row: 12, col: 8 }, { row: 13, col: 8 }, { row: 14, col: 8 },
    // Bottom row (right to left)
    { row: 14, col: 7 }, { row: 14, col: 6 },
    // Yellow start
    { row: 13, col: 6 }, { row: 12, col: 6 }, { row: 11, col: 6 }, { row: 10, col: 6 }, { row: 9, col: 6 }, { row: 8, col: 6 },
    // Turn left
    { row: 8, col: 5 }, { row: 8, col: 4 }, { row: 8, col: 3 }, { row: 8, col: 2 }, { row: 8, col: 1 }, { row: 8, col: 0 },
    // Left column (bottom to top)
    { row: 7, col: 0 }
];

// Safe squares (starting positions and colored squares)
const SAFE_SQUARES = [
    { row: 6, col: 1 },   // Red start
    { row: 1, col: 8 },   // Blue start  
    { row: 8, col: 13 },  // Green start
    { row: 13, col: 6 },  // Yellow start
    { row: 0, col: 8 },   // Blue safe
    { row: 6, col: 13 },  // Green safe
    { row: 14, col: 6 },  // Yellow safe
    { row: 8, col: 1 }    // Red safe
];

// Game State
class GameState {
    constructor() {
        this.players = [];
        this.currentPlayer = 0;
        this.diceValue = 0;
        this.gamePhase = 'setup'; // setup, playing, finished
        this.winner = null;
        this.moveHistory = [];
        this.turnCount = 1;
        this.roundCount = 1;
        this.selectedPiece = null;
        this.validMoves = [];
        this.settings = {
            soundEnabled: true,
            animationsEnabled: true,
            quickMatch: false,
            animationSpeed: 1
        };
        this.turnTimer = null;
        this.turnTimeLeft = GAME_CONFIG.TURN_TIMER;
    }

    addPlayer(name, color, isAI = false, difficulty = null) {
        const player = {
            id: this.players.length,
            name: name,
            color: color,
            isAI: isAI,
            difficulty: difficulty,
            pieces: []
        };

        // Initialize pieces (all start at home)
        for (let i = 0; i < GAME_CONFIG.PIECES_PER_PLAYER; i++) {
            player.pieces.push({
                id: i,
                position: -1, // -1 means at home
                isHome: true,
                isFinished: false,
                boardPosition: null
            });
        }

        this.players.push(player);
    }

    getCurrentPlayer() {
        return this.players[this.currentPlayer];
    }

    nextPlayer() {
        this.currentPlayer = (this.currentPlayer + 1) % this.players.length;
        this.turnCount++;
        if (this.currentPlayer === 0) {
            this.roundCount++;
        }
    }

    rollDice() {
        this.diceValue = Math.floor(Math.random() * 6) + 1;
        return this.diceValue;
    }

    getValidMoves(playerId, diceValue) {
        const player = this.players[playerId];
        const validMoves = [];

        player.pieces.forEach((piece, index) => {
            if (this.canMovePiece(playerId, index, diceValue)) {
                validMoves.push(index);
            }
        });

        return validMoves;
    }

    canMovePiece(playerId, pieceIndex, diceValue) {
        const piece = this.players[playerId].pieces[pieceIndex];
        
        // If piece is finished, can't move
        if (piece.isFinished) return false;
        
        // If piece is at home, can only move with 6
        if (piece.isHome && diceValue === 6) return true;
        if (piece.isHome && diceValue !== 6) return false;
        
        // Calculate new position
        const newPosition = piece.position + diceValue;
        const pathLength = this.settings.quickMatch ? 
            Math.floor(GAME_CONFIG.PATH_LENGTH * GAME_CONFIG.QUICK_MATCH_MULTIPLIER) : 
            GAME_CONFIG.PATH_LENGTH;
        
        // Check if move would go beyond finish
        if (newPosition > pathLength + GAME_CONFIG.GOAL_LENGTH - 1) return false;
        
        // Check if destination is blocked by own pieces
        if (this.isPositionBlockedByOwnPieces(playerId, newPosition)) return false;
        
        return true;
    }

    isPositionBlockedByOwnPieces(playerId, position) {
        const player = this.players[playerId];
        let piecesAtPosition = 0;
        
        player.pieces.forEach(piece => {
            if (!piece.isHome && !piece.isFinished && piece.position === position) {
                piecesAtPosition++;
            }
        });
        
        // Can't have more than 2 pieces at same position
        return piecesAtPosition >= 2;
    }

    movePiece(playerId, pieceIndex, diceValue) {
        const player = this.players[playerId];
        const piece = player.pieces[pieceIndex];
        
        if (!this.canMovePiece(playerId, pieceIndex, diceValue)) {
            return false;
        }
        
        let capturedPieces = [];
        
        // Move from home
        if (piece.isHome) {
            piece.isHome = false;
            piece.position = 0; // Start position
        } else {
            piece.position += diceValue;
        }
        
        // Check if piece reached goal area
        const pathLength = this.settings.quickMatch ? 
            Math.floor(GAME_CONFIG.PATH_LENGTH * GAME_CONFIG.QUICK_MATCH_MULTIPLIER) : 
            GAME_CONFIG.PATH_LENGTH;
            
        if (piece.position >= pathLength) {
            // Piece is in goal area or finished
            if (piece.position >= pathLength + GAME_CONFIG.GOAL_LENGTH) {
                piece.isFinished = true;
            }
        } else {
            // Check for captures on main path
            capturedPieces = this.checkForCaptures(playerId, piece.position);
        }
        
        // Update board position
        piece.boardPosition = this.getAbsoluteBoardPosition(playerId, piece.position);
        
        // Log the move
        this.logMove(playerId, pieceIndex, diceValue, capturedPieces);
        
        return { success: true, capturedPieces };
    }

    getAbsoluteBoardPosition(playerId, relativePosition) {
        const pathLength = this.settings.quickMatch ? 
            Math.floor(GAME_CONFIG.PATH_LENGTH * GAME_CONFIG.QUICK_MATCH_MULTIPLIER) : 
            GAME_CONFIG.PATH_LENGTH;
        
        // If in goal area
        if (relativePosition >= pathLength) {
            const goalIndex = relativePosition - pathLength;
            return BOARD_LAYOUT.GOAL_AREAS[PLAYER_COLORS[playerId]][goalIndex];
        }
        
        // Calculate position on main path
        const playerStartOffset = playerId * 13; // Each player starts 13 squares apart
        const absolutePosition = (relativePosition + playerStartOffset) % pathLength;
        
        return MAIN_PATH[absolutePosition];
    }

    checkForCaptures(currentPlayerId, position) {
        const capturedPieces = [];
        
        // Check if position is safe
        const boardPos = this.getAbsoluteBoardPosition(currentPlayerId, position);
        if (this.isSafeSquare(boardPos)) {
            return capturedPieces;
        }
        
        // Check all other players' pieces
        this.players.forEach((player, playerId) => {
            if (playerId === currentPlayerId) return;
            
            player.pieces.forEach((piece, pieceIndex) => {
                if (!piece.isHome && !piece.isFinished) {
                    const piecePos = this.getAbsoluteBoardPosition(playerId, piece.position);
                    if (piecePos.row === boardPos.row && piecePos.col === boardPos.col) {
                        // Capture the piece
                        piece.isHome = true;
                        piece.position = -1;
                        piece.boardPosition = null;
                        capturedPieces.push({ playerId, pieceIndex });
                    }
                }
            });
        });
        
        return capturedPieces;
    }

    isSafeSquare(position) {
        return SAFE_SQUARES.some(safe => 
            safe.row === position.row && safe.col === position.col
        );
    }

    checkWinCondition() {
        for (let player of this.players) {
            const finishedPieces = player.pieces.filter(piece => piece.isFinished).length;
            if (finishedPieces === GAME_CONFIG.PIECES_PER_PLAYER) {
                this.winner = player;
                this.gamePhase = 'finished';
                return true;
            }
        }
        return false;
    }

    logMove(playerId, pieceIndex, diceValue, capturedPieces) {
        const player = this.players[playerId];
        const move = {
            player: player.name,
            color: player.color,
            piece: pieceIndex + 1,
            dice: diceValue,
            captures: capturedPieces.length,
            turn: this.turnCount
        };
        this.moveHistory.push(move);
    }
}

// Game Controller
class LudoGame {
    constructor() {
        this.gameState = new GameState();
        this.boardElement = null;
        this.boardSquares = [];
        this.audioElements = {};
        this.animationQueue = [];
        this.isAnimating = false;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadAudioElements();
        this.loadSettings();
        this.showSetupModal();
    }

    setupEventListeners() {
        // Setup modal
        document.getElementById('start-game').addEventListener('click', () => this.startGame());
        document.getElementById('player-count').addEventListener('change', (e) => this.updatePlayerSetup(e.target.value));
        
        // Game controls
        document.getElementById('dice').addEventListener('click', () => this.rollDice());
        document.getElementById('roll-btn').addEventListener('click', () => this.rollDice());
        document.getElementById('pause-btn').addEventListener('click', () => this.pauseGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('save-btn').addEventListener('click', () => this.saveGame());
        
        // Modal controls
        document.getElementById('resume-btn').addEventListener('click', () => this.resumeGame());
        document.getElementById('play-again-btn').addEventListener('click', () => this.playAgain());
        document.getElementById('new-game-btn').addEventListener('click', () => this.newGame());
        
        // Settings
        document.getElementById('sound-toggle').addEventListener('click', () => this.toggleSound());
        document.getElementById('settings-btn').addEventListener('click', () => this.showSettingsModal());
        document.getElementById('save-settings-btn').addEventListener('click', () => this.saveSettings());
        
        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Touch support
        document.addEventListener('touchstart', (e) => this.handleTouch(e), { passive: true });
    }

    loadAudioElements() {
        this.audioElements = {
            dice: document.getElementById('dice-sound'),
            move: document.getElementById('move-sound'),
            capture: document.getElementById('capture-sound'),
            finish: document.getElementById('finish-sound')
        };
    }

    loadSettings() {
        const saved = localStorage.getItem('ludo-settings');
        if (saved) {
            this.gameState.settings = { ...this.gameState.settings, ...JSON.parse(saved) };
        }
        this.updateSettingsUI();
    }

    updateSettingsUI() {
        document.getElementById('sound-setting').checked = this.gameState.settings.soundEnabled;
        document.getElementById('animations-setting').checked = this.gameState.settings.animationsEnabled;
        document.getElementById('animation-speed').value = this.gameState.settings.animationSpeed;
        
        const soundIcon = document.querySelector('.sound-icon');
        soundIcon.textContent = this.gameState.settings.soundEnabled ? '🔊' : '🔇';
    }

    showSetupModal() {
        document.getElementById('setup-modal').classList.add('active');
        this.updatePlayerSetup(4);
    }

    updatePlayerSetup(playerCount) {
        const container = document.getElementById('players-setup');
        container.innerHTML = '';
        
        for (let i = 0; i < playerCount; i++) {
            const playerDiv = document.createElement('div');
            playerDiv.className = `player-setup ${PLAYER_COLORS[i]}`;
            playerDiv.innerHTML = `
                <div class="player-color-indicator ${PLAYER_COLORS[i]}" style="background: var(--color-${PLAYER_COLORS[i]})"></div>
                <input type="text" class="player-name-input" placeholder="Player ${i + 1}" value="Player ${i + 1}">
                <select class="player-type-select">
                    <option value="human">Human</option>
                    <option value="ai-easy">AI Easy</option>
                    <option value="ai-medium">AI Medium</option>
                    <option value="ai-hard">AI Hard</option>
                </select>
            `;
            container.appendChild(playerDiv);
        }
    }

    startGame() {
        const playerCount = parseInt(document.getElementById('player-count').value);
        const quickMatch = document.getElementById('quick-match').checked;
        
        // Reset game state
        this.gameState = new GameState();
        this.gameState.settings.quickMatch = quickMatch;
        
        // Add players
        const playerSetups = document.querySelectorAll('.player-setup');
        playerSetups.forEach((setup, index) => {
            const name = setup.querySelector('.player-name-input').value || `Player ${index + 1}`;
            const type = setup.querySelector('.player-type-select').value;
            const color = PLAYER_COLORS[index];
            
            let isAI = false;
            let difficulty = null;
            
            if (type.startsWith('ai-')) {
                isAI = true;
                difficulty = type.replace('ai-', '');
            }
            
            this.gameState.addPlayer(name, color, isAI, difficulty);
        });
        
        // Initialize game
        this.gameState.gamePhase = 'playing';
        this.createBoard();
        this.updateUI();
        this.hideModal('setup-modal');
        
        // Start first turn
        this.startTurn();
    }

    createBoard() {
        this.boardElement = document.getElementById('game-board');
        this.boardElement.innerHTML = '';
        this.boardSquares = [];
        
        // Create 15x15 grid
        for (let row = 0; row < GAME_CONFIG.BOARD_SIZE; row++) {
            this.boardSquares[row] = [];
            for (let col = 0; col < GAME_CONFIG.BOARD_SIZE; col++) {
                const square = document.createElement('div');
                square.className = 'board-square';
                square.dataset.row = row;
                square.dataset.col = col;
                
                // Add special square classes
                this.addSquareClasses(square, row, col);
                
                // Add click listener
                square.addEventListener('click', () => this.handleSquareClick(row, col));
                
                this.boardElement.appendChild(square);
                this.boardSquares[row][col] = square;
            }
        }
        
        this.renderPieces();
    }

    addSquareClasses(square, row, col) {
        // Check for home areas
        Object.entries(BOARD_LAYOUT.HOME_AREAS).forEach(([color, area]) => {
            if (row >= area.startRow && row <= area.endRow && 
                col >= area.startCol && col <= area.endCol) {
                square.classList.add(`home-${color}`);
            }
        });
        
        // Check for start positions
        Object.entries(BOARD_LAYOUT.START_POSITIONS).forEach(([color, pos]) => {
            if (row === pos.row && col === pos.col) {
                square.classList.add(`start-${color}`);
            }
        });
        
        // Check for goal areas
        Object.entries(BOARD_LAYOUT.GOAL_AREAS).forEach(([color, goals]) => {
            goals.forEach(goal => {
                if (row === goal.row && col === goal.col) {
                    square.classList.add(`goal-${color}`);
                }
            });
        });
        
        // Check for safe squares
        if (SAFE_SQUARES.some(safe => safe.row === row && safe.col === col)) {
            square.classList.add('safe');
        }
    }

    renderPieces() {
        // Clear all pieces from board
        document.querySelectorAll('.game-piece').forEach(piece => piece.remove());
        
        this.gameState.players.forEach((player, playerId) => {
            player.pieces.forEach((piece, pieceIndex) => {
                this.renderPiece(playerId, pieceIndex);
            });
        });
    }

    renderPiece(playerId, pieceIndex) {
        const player = this.gameState.players[playerId];
        const piece = player.pieces[pieceIndex];
        
        let targetSquare;
        
        if (piece.isHome) {
            // Place in home area
            const homeArea = BOARD_LAYOUT.HOME_AREAS[player.color];
            const homeRow = homeArea.startRow + 1 + Math.floor(pieceIndex / 2);
            const homeCol = homeArea.startCol + 1 + (pieceIndex % 2);
            targetSquare = this.boardSquares[homeRow][homeCol];
        } else if (piece.isFinished) {
            // Place in center (finished area)
            targetSquare = this.boardSquares[7][7];
        } else {
            // Place on board path
            const boardPos = piece.boardPosition || this.gameState.getAbsoluteBoardPosition(playerId, piece.position);
            targetSquare = this.boardSquares[boardPos.row][boardPos.col];
        }
        
        if (targetSquare) {
            const pieceElement = this.createPieceElement(playerId, pieceIndex);
            this.addPieceToSquare(targetSquare, pieceElement);
        }
    }

    createPieceElement(playerId, pieceIndex) {
        const player = this.gameState.players[playerId];
        const piece = document.createElement('div');
        piece.className = `game-piece ${player.color}`;
        piece.dataset.playerId = playerId;
        piece.dataset.pieceIndex = pieceIndex;
        piece.tabIndex = 0;
        piece.setAttribute('role', 'button');
        piece.setAttribute('aria-label', `${player.name} piece ${pieceIndex + 1}`);
        
        piece.addEventListener('click', () => this.handlePieceClick(playerId, pieceIndex));
        
        return piece;
    }

    addPieceToSquare(square, pieceElement) {
        // Check if square already has pieces
        let piecesContainer = square.querySelector('.pieces-stack');
        if (!piecesContainer) {
            piecesContainer = document.createElement('div');
            piecesContainer.className = 'pieces-stack';
            square.appendChild(piecesContainer);
        }
        
        piecesContainer.appendChild(pieceElement);
    }

    startTurn() {
        const currentPlayer = this.gameState.getCurrentPlayer();
        this.updateCurrentPlayerUI();
        this.startTurnTimer();
        
        // Clear previous selections
        this.clearSelection();
        
        if (currentPlayer.isAI) {
            // AI turn
            setTimeout(() => this.playAITurn(), 1000);
        } else {
            // Human turn - enable dice
            this.enableDice();
        }
    }

    startTurnTimer() {
        this.gameState.turnTimeLeft = GAME_CONFIG.TURN_TIMER;
        this.updateTimerUI();
        
        this.gameState.turnTimer = setInterval(() => {
            this.gameState.turnTimeLeft--;
            this.updateTimerUI();
            
            if (this.gameState.turnTimeLeft <= 0) {
                this.endTurn();
            }
        }, 1000);
    }

    stopTurnTimer() {
        if (this.gameState.turnTimer) {
            clearInterval(this.gameState.turnTimer);
            this.gameState.turnTimer = null;
        }
    }

    updateTimerUI() {
        document.getElementById('turn-timer').textContent = `${this.gameState.turnTimeLeft}s`;
    }

    rollDice() {
        if (this.gameState.gamePhase !== 'playing') return;
        
        const currentPlayer = this.gameState.getCurrentPlayer();
        if (currentPlayer.isAI) return;
        
        this.disableDice();
        this.animateDiceRoll();
        
        setTimeout(() => {
            const diceValue = this.gameState.rollDice();
            this.updateDiceUI(diceValue);
            this.playSound('dice');
            
            // Get valid moves
            this.gameState.validMoves = this.gameState.getValidMoves(this.gameState.currentPlayer, diceValue);
            
            if (this.gameState.validMoves.length === 0) {
                // No valid moves, end turn
                setTimeout(() => this.endTurn(), 1500);
            } else {
                // Highlight valid pieces
                this.highlightValidMoves();
                
                // Auto-move if only one valid move
                if (this.gameState.validMoves.length === 1) {
                    setTimeout(() => {
                        this.movePiece(this.gameState.currentPlayer, this.gameState.validMoves[0]);
                    }, 1000);
                }
            }
        }, 1000);
    }

    animateDiceRoll() {
        const dice = document.getElementById('dice');
        dice.classList.add('rolling');
        
        // Show random numbers during animation
        const interval = setInterval(() => {
            const randomValue = Math.floor(Math.random() * 6) + 1;
            document.getElementById('dice-dots').textContent = randomValue;
        }, 100);
        
        setTimeout(() => {
            clearInterval(interval);
            dice.classList.remove('rolling');
        }, 1000);
    }

    updateDiceUI(value) {
        document.getElementById('dice-dots').textContent = value;
    }

    enableDice() {
        const dice = document.getElementById('dice');
        const rollBtn = document.getElementById('roll-btn');
        dice.style.pointerEvents = 'auto';
        dice.style.opacity = '1';
        rollBtn.disabled = false;
    }

    disableDice() {
        const dice = document.getElementById('dice');
        const rollBtn = document.getElementById('roll-btn');
        dice.style.pointerEvents = 'none';
        dice.style.opacity = '0.6';
        rollBtn.disabled = true;
    }

    highlightValidMoves() {
        this.clearHighlights();
        
        this.gameState.validMoves.forEach(pieceIndex => {
            const piece = document.querySelector(`[data-player-id="${this.gameState.currentPlayer}"][data-piece-index="${pieceIndex}"]`);
            if (piece) {
                piece.classList.add('highlighted');
                piece.parentElement.parentElement.classList.add('highlighted');
            }
        });
    }

    clearHighlights() {
        document.querySelectorAll('.highlighted').forEach(el => {
            el.classList.remove('highlighted');
        });
    }

    clearSelection() {
        document.querySelectorAll('.selected').forEach(el => {
            el.classList.remove('selected');
        });
        this.gameState.selectedPiece = null;
    }

    handlePieceClick(playerId, pieceIndex) {
        if (this.gameState.gamePhase !== 'playing') return;
        if (playerId !== this.gameState.currentPlayer) return;
        if (!this.gameState.validMoves.includes(pieceIndex)) return;
        
        this.selectPiece(playerId, pieceIndex);
        this.movePiece(playerId, pieceIndex);
    }

    selectPiece(playerId, pieceIndex) {
        this.clearSelection();
        
        const piece = document.querySelector(`[data-player-id="${playerId}"][data-piece-index="${pieceIndex}"]`);
        if (piece) {
            piece.classList.add('selected');
            this.gameState.selectedPiece = { playerId, pieceIndex };
        }
    }

    movePiece(playerId, pieceIndex) {
        const result = this.gameState.movePiece(playerId, pieceIndex, this.gameState.diceValue);
        
        if (result.success) {
            this.animatePieceMovement(playerId, pieceIndex, result.capturedPieces);
            this.playSound('move');
            
            if (result.capturedPieces.length > 0) {
                this.playSound('capture');
                this.showCaptureEffect(result.capturedPieces);
            }
            
            // Check for win
            if (this.gameState.checkWinCondition()) {
                this.endGame();
                return;
            }
            
            // Check if player gets another turn (rolled 6 or captured)
            const getsAnotherTurn = this.gameState.diceValue === 6 || result.capturedPieces.length > 0;
            
            if (getsAnotherTurn) {
                setTimeout(() => {
                    this.clearHighlights();
                    this.clearSelection();
                    this.enableDice();
                }, 1000);
            } else {
                setTimeout(() => this.endTurn(), 1500);
            }
        }
    }

    animatePieceMovement(playerId, pieceIndex, capturedPieces) {
        const piece = document.querySelector(`[data-player-id="${playerId}"][data-piece-index="${pieceIndex}"]`);
        if (piece) {
            piece.classList.add('moving');
            setTimeout(() => {
                piece.classList.remove('moving');
                this.renderPieces(); // Re-render to update positions
                
                // Animate captured pieces
                if (capturedPieces.length > 0) {
                    setTimeout(() => {
                        capturedPieces.forEach(captured => {
                            this.renderPiece(captured.playerId, captured.pieceIndex);
                        });
                    }, 500);
                }
            }, 500);
        }
    }

    showCaptureEffect(capturedPieces) {
        capturedPieces.forEach(captured => {
            const piece = document.querySelector(`[data-player-id="${captured.playerId}"][data-piece-index="${captured.pieceIndex}"]`);
            if (piece) {
                this.createParticleEffect(piece.getBoundingClientRect());
            }
        });
    }

    createParticleEffect(rect) {
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.position = 'fixed';
            particle.style.left = rect.left + rect.width / 2 + 'px';
            particle.style.top = rect.top + rect.height / 2 + 'px';
            particle.style.width = '4px';
            particle.style.height = '4px';
            particle.style.background = '#ff6b6b';
            particle.style.zIndex = '9999';
            
            document.body.appendChild(particle);
            
            setTimeout(() => particle.remove(), 2000);
        }
    }

    endTurn() {
        this.stopTurnTimer();
        this.clearHighlights();
        this.clearSelection();
        this.disableDice();
        
        this.gameState.nextPlayer();
        this.updateUI();
        
        setTimeout(() => this.startTurn(), 500);
    }

    playAITurn() {
        const currentPlayer = this.gameState.getCurrentPlayer();
        
        // Roll dice
        const diceValue = this.gameState.rollDice();
        this.animateDiceRoll();
        this.playSound('dice');
        
        setTimeout(() => {
            this.updateDiceUI(diceValue);
            
            // Get valid moves
            const validMoves = this.gameState.getValidMoves(this.gameState.currentPlayer, diceValue);
            
            if (validMoves.length === 0) {
                // No valid moves
                setTimeout(() => this.endTurn(), 1000);
                return;
            }
            
            // AI decision making
            const chosenMove = this.makeAIDecision(currentPlayer, validMoves, diceValue);
            
            setTimeout(() => {
                this.selectPiece(this.gameState.currentPlayer, chosenMove);
                setTimeout(() => {
                    this.movePiece(this.gameState.currentPlayer, chosenMove);
                }, 500);
            }, 1000);
            
        }, 1000);
    }

    makeAIDecision(player, validMoves, diceValue) {
        const difficulty = AI_DIFFICULTY[player.difficulty.toUpperCase()];
        
        // Random decision for easy AI
        if (Math.random() < difficulty.randomness) {
            return validMoves[Math.floor(Math.random() * validMoves.length)];
        }
        
        // Strategic decision
        let bestMove = validMoves[0];
        let bestScore = -1;
        
        validMoves.forEach(moveIndex => {
            let score = 0;
            const piece = player.pieces[moveIndex];
            
            // Simulate move
            const newPosition = piece.isHome ? 0 : piece.position + diceValue;
            
            // Prioritize getting pieces out of home
            if (piece.isHome && diceValue === 6) {
                score += 50 * difficulty.progressWeight;
            }
            
            // Prioritize captures
            const boardPos = this.gameState.getAbsoluteBoardPosition(player.id, newPosition);
            const captures = this.simulateCaptures(player.id, boardPos);
            score += captures.length * 100 * difficulty.captureWeight;
            
            // Prioritize safety (moving to safe squares)
            if (this.gameState.isSafeSquare(boardPos)) {
                score += 30 * difficulty.safetyWeight;
            }
            
            // Prioritize progress toward goal
            score += newPosition * difficulty.progressWeight;
            
            // Prioritize finishing pieces
            const pathLength = this.gameState.settings.quickMatch ? 
                Math.floor(GAME_CONFIG.PATH_LENGTH * GAME_CONFIG.QUICK_MATCH_MULTIPLIER) : 
                GAME_CONFIG.PATH_LENGTH;
            if (newPosition >= pathLength) {
                score += 200 * difficulty.progressWeight;
            }
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = moveIndex;
            }
        });
        
        return bestMove;
    }

    simulateCaptures(playerId, position) {
        const captures = [];
        
        if (this.gameState.isSafeSquare(position)) {
            return captures;
        }
        
        this.gameState.players.forEach((player, otherPlayerId) => {
            if (otherPlayerId === playerId) return;
            
            player.pieces.forEach((piece, pieceIndex) => {
                if (!piece.isHome && !piece.isFinished) {
                    const piecePos = this.gameState.getAbsoluteBoardPosition(otherPlayerId, piece.position);
                    if (piecePos.row === position.row && piecePos.col === position.col) {
                        captures.push({ playerId: otherPlayerId, pieceIndex });
                    }
                }
            });
        });
        
        return captures;
    }

    updateUI() {
        this.updateCurrentPlayerUI();
        this.updatePlayersStatus();
        this.updateGameStats();
        this.updateMoveLog();
    }

    updateCurrentPlayerUI() {
        const currentPlayer = this.gameState.getCurrentPlayer();
        document.getElementById('current-player-name').textContent = currentPlayer.name;
        
        const avatar = document.getElementById('current-avatar');
        avatar.className = `player-avatar ${currentPlayer.color}`;
    }

    updatePlayersStatus() {
        const container = document.getElementById('players-status');
        container.innerHTML = '';
        
        this.gameState.players.forEach((player, index) => {
            const statusDiv = document.createElement('div');
            statusDiv.className = `player-status ${index === this.gameState.currentPlayer ? 'active' : ''}`;
            
            const homePieces = player.pieces.filter(p => p.isHome).length;
            const finishedPieces = player.pieces.filter(p => p.isFinished).length;
            const activePieces = GAME_CONFIG.PIECES_PER_PLAYER - homePieces - finishedPieces;
            
            statusDiv.innerHTML = `
                <div class="player-status-avatar ${player.color}"></div>
                <div class="player-status-info">
                    <div class="player-status-name">${player.name}</div>
                    <div class="player-status-pieces">
                        Home: ${homePieces} | Active: ${activePieces} | Finished: ${finishedPieces}
                    </div>
                </div>
            `;
            
            container.appendChild(statusDiv);
        });
    }

    updateGameStats() {
        document.getElementById('turn-count').textContent = this.gameState.turnCount;
        document.getElementById('round-count').textContent = this.gameState.roundCount;
    }

    updateMoveLog() {
        const container = document.getElementById('move-log');
        container.innerHTML = '';
        
        // Show last 10 moves
        const recentMoves = this.gameState.moveHistory.slice(-10);
        recentMoves.forEach(move => {
            const logEntry = document.createElement('div');
            logEntry.className = 'log-entry';
            logEntry.innerHTML = `
                <strong>${move.player}</strong> rolled ${move.dice}, moved piece ${move.piece}
                ${move.captures > 0 ? ` (captured ${move.captures})` : ''}
            `;
            container.appendChild(logEntry);
        });
        
        container.scrollTop = container.scrollHeight;
    }

    endGame() {
        this.gameState.gamePhase = 'finished';
        this.stopTurnTimer();
        this.playSound('finish');
        
        setTimeout(() => {
            this.showGameOverModal();
        }, 1000);
    }

    showGameOverModal() {
        const modal = document.getElementById('game-over-modal');
        const winnerInfo = document.getElementById('winner-info');
        const standings = document.getElementById('final-standings');
        
        // Winner info
        const winner = this.gameState.winner;
        winnerInfo.innerHTML = `
            <div class="winner-avatar ${winner.color}"></div>
            <div class="winner-name">${winner.name} Wins!</div>
            <div>Congratulations! 🎉</div>
        `;
        
        // Final standings
        const sortedPlayers = [...this.gameState.players].sort((a, b) => {
            const aFinished = a.pieces.filter(p => p.isFinished).length;
            const bFinished = b.pieces.filter(p => p.isFinished).length;
            return bFinished - aFinished;
        });
        
        standings.innerHTML = '<h3>Final Standings</h3>';
        sortedPlayers.forEach((player, index) => {
            const finishedPieces = player.pieces.filter(p => p.isFinished).length;
            const standingDiv = document.createElement('div');
            standingDiv.className = 'standing-item';
            standingDiv.innerHTML = `
                <div class="standing-position">${index + 1}.</div>
                <div class="standing-avatar ${player.color}"></div>
                <div>${player.name} - ${finishedPieces}/4 pieces finished</div>
            `;
            standings.appendChild(standingDiv);
        });
        
        modal.classList.add('active');
    }

    playSound(type) {
        if (!this.gameState.settings.soundEnabled) return;
        
        const audio = this.audioElements[type];
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(() => {}); // Ignore autoplay restrictions
        }
    }

    // Modal and UI methods
    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    pauseGame() {
        if (this.gameState.gamePhase === 'playing') {
            this.stopTurnTimer();
            this.showModal('pause-modal');
        }
    }

    resumeGame() {
        this.hideModal('pause-modal');
        if (this.gameState.gamePhase === 'playing') {
            this.startTurnTimer();
        }
    }

    restartGame() {
        if (confirm('Are you sure you want to restart the game?')) {
            this.newGame();
        }
    }

    newGame() {
        this.hideModal('game-over-modal');
        this.hideModal('pause-modal');
        this.showSetupModal();
    }

    playAgain() {
        // Restart with same players
        const players = this.gameState.players.map(p => ({
            name: p.name,
            color: p.color,
            isAI: p.isAI,
            difficulty: p.difficulty
        }));
        
        this.gameState = new GameState();
        players.forEach(p => {
            this.gameState.addPlayer(p.name, p.color, p.isAI, p.difficulty);
        });
        
        this.gameState.gamePhase = 'playing';
        this.createBoard();
        this.updateUI();
        this.hideModal('game-over-modal');
        this.startTurn();
    }

    saveGame() {
        const gameData = {
            gameState: this.gameState,
            timestamp: Date.now()
        };
        
        localStorage.setItem('ludo-saved-game', JSON.stringify(gameData));
        alert('Game saved successfully!');
    }

    loadGame() {
        const saved = localStorage.getItem('ludo-saved-game');
        if (saved) {
            const gameData = JSON.parse(saved);
            this.gameState = Object.assign(new GameState(), gameData.gameState);
            this.createBoard();
            this.updateUI();
            this.hideModal('setup-modal');
            
            if (this.gameState.gamePhase === 'playing') {
                this.startTurn();
            }
        }
    }

    toggleSound() {
        this.gameState.settings.soundEnabled = !this.gameState.settings.soundEnabled;
        this.updateSettingsUI();
        this.saveSettings();
    }

    showSettingsModal() {
        this.showModal('settings-modal');
    }

    saveSettings() {
        const settings = {
            soundEnabled: document.getElementById('sound-setting').checked,
            animationsEnabled: document.getElementById('animations-setting').checked,
            animationSpeed: parseFloat(document.getElementById('animation-speed').value)
        };
        
        this.gameState.settings = { ...this.gameState.settings, ...settings };
        localStorage.setItem('ludo-settings', JSON.stringify(settings));
        this.updateSettingsUI();
        this.hideModal('settings-modal');
    }

    // Keyboard and accessibility support
    handleKeyboard(e) {
        if (e.key === 'Escape') {
            // Close modals or pause game
            const activeModal = document.querySelector('.modal.active');
            if (activeModal) {
                activeModal.classList.remove('active');
            } else if (this.gameState.gamePhase === 'playing') {
                this.pauseGame();
            }
        } else if (e.key === ' ' || e.key === 'Enter') {
            // Roll dice if it's player's turn
            if (e.target.id === 'dice' || e.target.id === 'roll-btn') {
                e.preventDefault();
                this.rollDice();
            }
        }
    }

    handleTouch(e) {
        // Handle touch events for mobile
        // This is handled by CSS and click events
    }

    handleSquareClick(row, col) {
        // Handle clicking on board squares
        // This could be used for additional interactions
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.ludoGame = new LudoGame();
});

// Export for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LudoGame, GameState, GAME_CONFIG };
}


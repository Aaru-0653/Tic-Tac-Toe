const cells = document.querySelectorAll('.cell');
    const statusText = document.getElementById('status');
    let currentPlayer = 'X';
    let board = ["", "", "", "", "", "", "", "", ""];
    let gameActive = true;

    const winConditions = [
      [0,1,2], [3,4,5], [6,7,8], // rows
      [0,3,6], [1,4,7], [2,5,8], // cols
      [0,4,8], [2,4,6]           // diagonals
    ];

    function checkWinner() {
      for (let condition of winConditions) {
        const [a, b, c] = condition;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
          statusText.textContent = `🎉 Player ${board[a]} wins!`;

          // highlight winning cells
          document.querySelector(`[data-index="${a}"]`).classList.add("winner");
          document.querySelector(`[data-index="${b}"]`).classList.add("winner");
          document.querySelector(`[data-index="${c}"]`).classList.add("winner");

          gameActive = false;
          return;
        }
      }

      if (!board.includes("")) {
        statusText.textContent = "It's a Draw 🤝";
        gameActive = false;
      }
    }

    cells.forEach(cell => {
      cell.addEventListener('click', () => {
        const index = cell.getAttribute('data-index');
        if (board[index] === "" && gameActive) {
          board[index] = currentPlayer;
          cell.textContent = currentPlayer;
          checkWinner();
          if (gameActive) {
            currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
            statusText.textContent = `Player ${currentPlayer}'s turn`;
          }
        }
      });
    });

    function resetGame() {
      board = ["", "", "", "", "", "", "", "", ""];
      gameActive = true;
      currentPlayer = 'X';
      cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove("winner"); // remove highlights
      });
      statusText.textContent = "Player X's turn";
    }
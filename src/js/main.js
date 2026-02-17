const butto = document.getElementById('destination1');
const button = document.getElementById('destination');
const block = document.getElementById('hiddenBlock');
const allblock = document.getElementById('help');
function showBlock() {
    allblock.style.opacity = '0';

    setTimeout(() => {
        allblock.style.display =  'none';
        block.style.display = 'flex';

        setTimeout(() => {
            block.style.opacity = '1';
        }, 20);

    }, 500);
}
if (butto) butto.addEventListener('click', showBlock);
if (button) button.addEventListener('click', showBlock);


const exitButtons = document.querySelectorAll('.exit-destination');

exitButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        block.style.opacity = '0';
        
        setTimeout(() => {
            block.style.display = 'none';
            allblock.style.display = 'block'; 

            setTimeout(() => {
                allblock.style.opacity = '1';
            }, 20);
        }, 500);
    });
});
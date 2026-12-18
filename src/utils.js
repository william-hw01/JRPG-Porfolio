export function displayDialogue(sentences, onDisplayEnd) {
    const dialogueUI = document.getElementById('dialogue-container');
    const dialogue = document.getElementById('dialogue');
    
    dialogueUI.style.display = 'block';
    
    let currentSentenceIndex = 0;
    let currentCharIndex = 0;
    let currentText = '';
    let interval;
    let isTyping = false;
    let allSentencesShown = false;

    const handleSpace = (e) => {
        if (e.code !== 'Space') return;
        

        if (isTyping) {
            clearInterval(interval);
            currentText = sentences[currentSentenceIndex];
            dialogue.innerHTML = currentText + '<br/><span style="opacity:0.5">[Press Space]</span>';
            isTyping = false;
            return;
        }
        

        currentSentenceIndex++;
        if (currentSentenceIndex < sentences.length) {
            startTyping();
        } else {
            finishDialogue();
        }
    };

    const startTyping = () => {
        currentCharIndex = 0;
        currentText = '';
        isTyping = true;
        dialogue.innerHTML = '';
        
        interval = setInterval(() => {
            if (currentCharIndex < sentences[currentSentenceIndex].length) {
                currentText += sentences[currentSentenceIndex][currentCharIndex];
                dialogue.innerHTML = currentText;
                currentCharIndex++;
                return;
            } else {
                clearInterval(interval);
                dialogue.innerHTML += '<br/><span style="opacity:0.5">[Press Space]</span>';
                isTyping = false;
            }
        }, 10);
    };

    const finishDialogue = () => {
        clearInterval(interval);
        onDisplayEnd();
        dialogueUI.style.display = 'none';
        dialogue.innerHTML = '';
        window.removeEventListener('keydown', handleSpace);
        allSentencesShown = true;
    };

    window.addEventListener('keydown', handleSpace);
    startTyping();
}

export function displayHint(hintText, isVisible) {
    const hintUI = document.getElementById('hint-container');
    const hint = document.getElementById('hint');
    hintUI.style.display = isVisible ? 'block' : 'none';
    if (isVisible) {
        hint.innerHTML = hintText;
    } else {
        hint.innerHTML = '';
    }
}


export function playerMovement(scene, player, cursor, playerSpeed, multiplier = 1) {
    player.setVelocity(0);

    const keyboard = scene.input.keyboard;

    const A = keyboard.addKey('A');
    const D = keyboard.addKey('D');
    const W = keyboard.addKey('W');
    const S = keyboard.addKey('S');

    let isMoving = false;

    if (cursor.left.isDown || A.isDown) {
        if (player.anims.currentAnim?.key !== 'left_walk') {
            player.anims.play('left_walk', true);
        }
        player.setVelocityX(-playerSpeed * multiplier);
        isMoving = true;

    } else if (cursor.right.isDown || D.isDown) {
        if (player.anims.currentAnim?.key !== 'right_walk') {
            player.anims.play('right_walk', true);
        }
        player.setVelocityX(playerSpeed * multiplier);
        isMoving = true;

    } else if (cursor.up.isDown || W.isDown) {
        if (player.anims.currentAnim?.key !== 'back_walk') {
            player.anims.play('back_walk', true);
        }
        player.setVelocityY(-playerSpeed * multiplier);
        isMoving = true;

    } else if (cursor.down.isDown || S.isDown) {
        if (player.anims.currentAnim?.key !== 'front_walk') {
            player.anims.play('front_walk', true);
        }
        player.setVelocityY(playerSpeed * multiplier);
        isMoving = true;

    } else {
        player.anims.stop();
        player.setTexture('protagonist_64x64');
    }

    // Play footsteps while moving
    if (isMoving) {
        const now = scene.time.now;

        if (!scene.nextFootstepTime || now >= scene.nextFootstepTime) {
            if (scene.cache.audio.exists('footStep')) {
                scene.sound.play('footStep', { rate: 6, volume: 0.6 });
            }
            scene.nextFootstepTime = now + 700;
        }
    } else {
        scene.nextFootstepTime = 0;
    }
}

export function updateInteractableReveal(
    scene,
    player,
    revealKey,
    groups
) {
    const displayNames = {
        PC: 'Computer (PC)',
        portfolioRM: 'Portfolio Room',
        academic: 'Academic',
        JRPGMap: 'JRPG (In Development)',
        undevelop: 'JRPG (In Development)',
        JRPG_hint: 'JRPG Info'
    };
  
    if (!scene.interactableRevealLabels) {
        scene.interactableRevealLabels = new Map();
    }

    const labels = scene.interactableRevealLabels;

    if (!player?.body || !revealKey) {
        labels.forEach(label => label.setVisible(false));
        return;
    }

    const revealHeld = revealKey.isDown && !scene.inDialogue;

    const activeObjects = new Set();

    for (const group of groups || []) {
        if (!group) continue;

        const objects = group.getChildren();

        for (const obj of objects) {
            if (!obj.active || !obj.body) continue;

            activeObjects.add(obj);

            const type = obj.getData('type');

            const hiddenTypes = [
                'PC_Hint',
                'academic_hint',
                'JRPG_hint',
                'spawnPT',
                'portfolioRM',
                'undevelop'
            ];

            if (hiddenTypes.includes(type)) {
                continue;
            }

            const name = displayNames[type] ??
                String(type ?? 'Interactable').replace(/_/g, ' ');

            const body = obj.body;

            const left = body.x;
            const top = body.y;
            const width = body.width;
            const height = body.height;


            const centerX = left + width / 2;
            const centerY = top + height / 2;

            let label = labels.get(obj);

            if (!label) {
                label = scene.add.text(
                    centerX,
                    centerY,
                    name,
                    {
                        fontFamily: 'Arial',
                        fontSize: '15px',
                        color: '#ffffff',
                        backgroundColor: '#202938',
                        padding: {
                            x: 3,
                            y: 2
                        },
                        align: 'center',
                        wordWrap: {
                            width: Math.max(1, width - 6)
                        }
                    }
                );

                label.setOrigin(0.5, 0.5);
                label.setDepth(2000);

                labels.set(obj, label);
            }

            label.setPosition(centerX, centerY);

            const availableWidth = Math.max(1, width - 6);
            const availableHeight = Math.max(1, height - 6);

            const scaleX = availableWidth / Math.max(label.width, 1);
            const scaleY = availableHeight / Math.max(label.height, 1);

            const fitScale = Math.min(1, scaleX, scaleY);

            label.setScale(fitScale);

            label.setVisible(
                revealHeld &&
                width > 6 &&
                height > 6
            );
        }
    }

    // Clean up removed objects
    labels.forEach((label, obj) => {
        if (!activeObjects.has(obj)) {
            label.destroy();
            labels.delete(obj);
        }
    });
}
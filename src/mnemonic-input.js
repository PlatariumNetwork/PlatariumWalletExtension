function createWordInputRow(index) {
  const li = document.createElement('li');
  const span = document.createElement('span');
  span.className = 'mnemonic-index';
  span.textContent = String(index);
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'mnemonic-word-input';
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.setAttribute('data-word-index', String(index));
  li.appendChild(span);
  li.appendChild(input);
  return li;
}

export function mountMnemonicWordInputs(listAId, listBId) {
  const listA = document.getElementById(listAId);
  const listB = document.getElementById(listBId);
  if (!listA || !listB) return;
  listA.innerHTML = '';
  listB.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    listA.appendChild(createWordInputRow(i + 1));
  }
  for (let i = 0; i < 12; i++) {
    listB.appendChild(createWordInputRow(i + 13));
  }
  const onPaste = (e) => {
    const text = e.clipboardData?.getData('text') || '';
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length < 2) return;
    e.preventDefault();
    fillMnemonicWordInputs(listAId, listBId, words);
  };
  listA.addEventListener('paste', onPaste);
  listB.addEventListener('paste', onPaste);
}

export function readMnemonicFromWordInputs(listAId, listBId) {
  const words = [];
  for (const listId of [listAId, listBId]) {
    const list = document.getElementById(listId);
    if (!list) continue;
    list.querySelectorAll('.mnemonic-word-input').forEach((inp) => {
      const w = inp.value.trim();
      if (w) words.push(w);
    });
  }
  return words.join(' ');
}

export function clearMnemonicWordInputs(listAId, listBId) {
  for (const listId of [listAId, listBId]) {
    document.getElementById(listId)?.querySelectorAll('.mnemonic-word-input').forEach((inp) => {
      inp.value = '';
    });
  }
}

export function fillMnemonicWordInputs(listAId, listBId, words) {
  const inputs = [];
  for (const listId of [listAId, listBId]) {
    document.getElementById(listId)?.querySelectorAll('.mnemonic-word-input').forEach((inp) => {
      inputs.push(inp);
    });
  }
  for (let i = 0; i < inputs.length; i++) {
    inputs[i].value = words[i] || '';
  }
}

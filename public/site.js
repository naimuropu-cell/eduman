document.addEventListener('click', event => {
  const add = event.target.closest('[data-add]');
  if (add) {
    const section = add.closest('.edit-section');
    const list = section.querySelector('[data-items]');
    if (list.children.length >= 30) return;
    const index = section.dataset.index === undefined ? list.children.length : Number(section.dataset.index);
    section.dataset.index = index + 1;
    const row = section.querySelector('template').content.cloneNode(true);
    for (const input of row.querySelectorAll('[name]')) input.name = input.name.replace('.ITEM.', '.' + index + '.');
    list.append(row);
    list.lastElementChild.querySelector('input').focus();
  }

  const remove = event.target.closest('[data-remove]');
  if (remove) {
    const section = remove.closest('.edit-section');
    const list = section.querySelector('[data-items]');
    if (section.dataset.index === undefined) section.dataset.index = list.children.length;
    remove.closest('[data-item]').remove();
    section.querySelector('[data-add]').focus();
  }

  const removeImage = event.target.closest('[data-remove-image]');
  if (removeImage) {
    const media = removeImage.closest('.media-field');
    media.querySelector('input[type=hidden]').value = '';
    media.querySelector('input[type=file]').value = '';
    media.querySelector('[data-file-status]').textContent = 'ছবিটি সরানো হয়েছে';
  }
});

document.addEventListener('change', event => {
  if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-file-input]')) return;
  const input = event.target;
  const file = input.files[0];
  const media = input.closest('.media-field');
  const hidden = media.querySelector('input[type=hidden]');
  const status = media.querySelector('[data-file-status]');
  if (!file) return;
  if (file.size > 1_000_000 || !['image/jpeg','image/png','image/webp'].includes(file.type)) {
    status.textContent = '১ মেগাবাইটের মধ্যে JPG, PNG বা WebP ছবি দিন';
    input.value = '';
    return;
  }
  const reader = new FileReader();
  reader.addEventListener('load',() => {
    if (input.files[0] !== file) return;
    hidden.value = reader.result;
    status.textContent = file.name;
  });
  reader.readAsDataURL(file);
});

$('#bkSave').addEventListener('click', async () => {
  let photos = {},
    lost = false;
  try {
    photos = await allPhotos();
  } catch {
    lost = withPhoto.size > 0;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([exportBackup(photos)], { type: 'application/json' }));
  a.download = 'hanakol-' + today() + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast(lost ? 'اتحفظ الملف، بس من غير الصور' : 'اتحفظ الملف');
});
$('#bkLoad').addEventListener('click', () => $('#bkFile').click());
$('#bkFile').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = async () => {
    try {
      const out = parseBackup(r.result);
      replaceAll(out);
      // pictures are only added, so an old file never takes any away
      await putPhotos(photosIn(r.result)).catch(() => toast('رجعت كل حاجة إلا الصور، مفيش مساحة كفاية'));
      const nc = (out.custom || []).length,
        nf = (out.fav || []).length;
      toast('رجعت النسخة' + (nc ? '، فيها ' + AD(nc) + ' أكلة من إيدك' : '') + (nf ? ' و' + AD(nf) + ' مفضلة' : ''));
      setTimeout(() => location.reload(), 1200);
    } catch (x) {
      toast(
        x.message === 'newer'
          ? 'النسخة دي من إصدار أحدث من التطبيق. حدّثي الصفحة الأول وجربي تاني'
          : 'الملف ده مش نسخة سليمة من التطبيق، ومغيّرتش حاجة',
      );
    }
  };
  r.readAsText(f);
  e.target.value = '';
});

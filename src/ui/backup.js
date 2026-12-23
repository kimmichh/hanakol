$('#bkSave').addEventListener('click', () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([exportBackup()], { type: 'application/json' }));
  a.download = 'hanakol-' + today() + '.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  toast('اتحفظ الملف');
});
$('#bkLoad').addEventListener('click', () => $('#bkFile').click());
$('#bkFile').addEventListener('change', e => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const out = parseBackup(r.result);
      replaceAll(out);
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

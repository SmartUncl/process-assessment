export const metadata = {
  title: "Опрос не выбран",
};

export default function Home() {
  return (
    <main className="empty-state">
      <section className="empty-card">
        <div className="brand-mark" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className="eyebrow">Короткий опрос</p>
        <h1>Форма не выбрана</h1>
        <p>
          Пожалуйста, откройте персональную ссылку, которую вам направил
          партнёр.
        </p>
      </section>
    </main>
  );
}

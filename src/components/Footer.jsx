function Footer({ totalCount }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="w-full max-w-xl mx-auto mt-auto pt-6 px-1 flex flex-wrap items-center justify-between gap-2 text-xs"
      style={{ color: "var(--text-muted)" }}
    >
      <span className="inline-flex items-center gap-1.5">
        <img
          src="/logo.png"
          alt=""
          width="24"
          height="24"
          className="size-6 shrink-0 object-contain"
        />
        <span>&copy; {currentYear} KarLo. All rights reserved.</span>
      </span>
      <span>
        {totalCount === 0
          ? "Press Enter to add a task"
          : `${totalCount} ${totalCount === 1 ? "task" : "tasks"} total`}
      </span>
    </footer>
  );
}

export default Footer;

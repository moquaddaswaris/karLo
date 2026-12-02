function Footer({ totalCount }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="w-full max-w-xl mx-auto mt-auto pt-6 px-4 sm:px-5 flex flex-wrap items-center justify-between gap-2 text-xs"
      style={{ color: "var(--text-muted)" }}
    >
      <span>&copy; {currentYear} KarLo. All rights reserved.</span>
      <span>
        {totalCount === 0
          ? "Press Enter to add a task"
          : `${totalCount} ${totalCount === 1 ? "task" : "tasks"} total`}
      </span>
    </footer>
  );
}

export default Footer;

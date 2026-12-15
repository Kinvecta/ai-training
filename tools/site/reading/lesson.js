(() => {
  function keepTopic() {
    const topic = document.getElementById(location.hash.slice(1));
    const matched = topic?.matches(".reading-heading, #trace, #tasks, #worked, .film, .course-lab");
    document.querySelectorAll(".topnav [hreflang], .switch")
      .forEach((a) => (a.hash = matched ? topic.id : ""));
  }
  window.addEventListener("hashchange", keepTopic);
  keepTopic();
})();

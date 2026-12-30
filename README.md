# Tianyi’s Notes

A bilingual personal notebook on AI and robotics. [Visit the website](https://shphoebus.github.io/).

## Editing

Use Quarto to run `quarto preview` and `quarto render`. The output directory is `dist`. The site uses the template in `shell.html`, with the homepage and navigation in `site.js`. Use `site.css` for styling.

Include a published Markdown entry from `index.qmd` with a Quarto include shortcode. Use a fenced div with a unique ID, the class `entry`, a `data-kind` of `blog`, `lab`, `til` or `research`, and an ISO `data-date`. Language blocks use `.en` and `.zh` with a level-two heading for the title. Optional list summaries use `data-brief-en` and `data-brief-zh`. Keep unpublished material outside this public repository.

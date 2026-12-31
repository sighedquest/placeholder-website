// npm run ship: build the flower into ../index.html and attach the editable UI files
import { readFileSync, writeFileSync } from 'node:fs'
const html = readFileSync('dist/index.html', 'utf8')
const tags = `<!-- Made with ❤️ by your Baka -->
<link rel="stylesheet" href="love.css">
<script src="love.js"></script>
`
const i = html.lastIndexOf('</body>')
writeFileSync('../index.html', (html.slice(0, i) + tags + html.slice(i)).replace('<title>The language of love</title>', '<title>Happy Together</title><link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌹</text></svg>">'))

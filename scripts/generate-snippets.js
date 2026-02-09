import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// 1. Setup de Caminhos
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const configPath = path.resolve(__dirname, '../skopos.config.js');
const vscodeDir = path.resolve(__dirname, '../.vscode');
const snippetsPath = path.resolve(vscodeDir, 'skopos.code-snippets');

// 2. Carregar Configuração
// Como skopos.config.js é CommonJS, usamos import dinâmico ou require. 
// Vamos ler como módulo para compatibilidade.
import(configPath).then((module) => {
    const config = module.default || module;
    
    // Extrair prefixo (padrão para 's-' se não existir)
    // Se for string vazia "", respeita isso.
    const rawPrefix = config.components?.prefix;
    const prefix = rawPrefix !== undefined ? rawPrefix : 's-';

    console.log(`🔧 Generating VS Code snippets with prefix: "${prefix}"...`);

    // 3. Definir Templates (Com injeção do prefixo)
    const snippets = {
        "Skopos Config Init": {
            "prefix": `${prefix}init`,
            "body": [
                "module.exports = {",
                "\tseeds: {",
                "\t\tbrand: '${1:#007AFF}',",
                "\t\tneutral: '${2:auto}'",
                "\t},",
                "\tcontent: ['./src/**/*.html']",
                "};"
            ],
            "description": "Scaffold a basic skopos.config.js"
        },
        "Skopos Button": {
            "prefix": `${prefix}btn`,
            "body": [
                `<button class="${prefix}btn ${prefix}bg-\${1|brand,success,danger,warning,info|} ${prefix}text-on-\${1} \${2:${prefix}shadow-1}">`,
                "\t${3:Click Me}",
                "</button>"
            ],
            "description": "SkoposCSS Button with Intent Picker"
        },
        "Skopos Card": {
            "prefix": `${prefix}card`,
            "body": [
                `<div class="${prefix}card ${prefix}shadow-\${1|1,2,3,4,5|} ${prefix}p-\${2:6} ${prefix}rounded-\${3:medium}">`,
                "\t<h3 class=\"${prefix}text-lg ${prefix}font-bold\">\${4:Title}</h3>",
                "\t<p class=\"${prefix}text-muted\">\${5:Content}</p>",
                "</div>"
            ],
            "description": "SkoposCSS Card with Elevation"
        },
        "Skopos Grid (Responsive)": {
            "prefix": `${prefix}grid`,
            "body": [
                `<div class="${prefix}grid ${prefix}gap-\${1:4} ${prefix}grid-cols-\${2:1} md:${prefix}grid-cols-\${3:2} lg:${prefix}grid-cols-\${4:4}">`,
                "\t\${5:}",
                "</div>"
            ],
            "description": "SkoposCSS Responsive Grid Container"
        },
        "Skopos Input": {
            "prefix": `${prefix}input`,
            "body": [
                `<input type="text" class="${prefix}input ${prefix}p-2 ${prefix}rounded-subtle ${prefix}border-dim" placeholder="\${1:Placeholder...}" />`
            ],
            "description": "SkoposCSS Input Field"
        },
        "Skopos Dark Container": {
            "prefix": `${prefix}dark`,
            "body": [
                `<div class="${prefix}dark ${prefix}bg-canvas ${prefix}text-main ${prefix}p-\${1:4}">`,
                "\t\${2:}",
                "</div>"
            ],
            "description": "Forces Dark Mode context (Aurora Physics)"
        },
        "Skopos Badge": {
            "prefix": `${prefix}badge`,
            "body": [
                `<span class="${prefix}badge ${prefix}bg-\${1|brand,neutral,success,danger|} ${prefix}text-on-\${1}">`,
                "\t\${2:Label}",
                "</span>"
            ],
            "description": "Small status indicator"
        },
        "Skopos Alert": {
            "prefix": `${prefix}alert`,
            "body": [
                `<div class="${prefix}alert">`,
                `\t<div class="${prefix}alert-content">`,
                `\t\t<h4 class="${prefix}alert-title">\${1:Attention}</h4>`,
                "\t\t<p>\${2:Message goes here...}</p>",
                "\t</div>",
                "</div>"
            ],
            "description": "Feedback message box"
        },
        "Skopos Avatar": {
            "prefix": `${prefix}avatar`,
            "body": [
                `<div class="${prefix}avatar \${1|${prefix}avatar-sm,${prefix}avatar-lg|}">`,
                "\t\${2:AB}",
                "</div>"
            ],
            "description": "User avatar with initials or image"
        },
        "Skopos Flex Container": {
            "prefix": `${prefix}flex`,
            "body": [
                `<div class="${prefix}flex ${prefix}items-\${1|center,start,end|} ${prefix}justify-\${2|between,center,start,end|} ${prefix}gap-\${3:4}">`,
                "\t\${4:}",
                "</div>"
            ],
            "description": "Flexbox container with common utilities"
        },
        "Skopos Switch": {
            "prefix": `${prefix}switch`,
            "body": [
                `<label class="${prefix}switch">`,
                `\t<input type="checkbox" class="${prefix}switch-input">`,
                `\t<span class="${prefix}switch-track">`,
                `\t\t<span class="${prefix}switch-thumb"></span>`,
                `\t</span>`,
                `</label>`
            ],
            "description": "Toggle switch component"
        },
        "Skopos Progress": {
            "prefix": `${prefix}progress`,
            "body": [
                `<div class="${prefix}progress \${1|,${prefix}progress-sm,${prefix}progress-lg,${prefix}progress-xl|} \${2|,${prefix}progress-fill,${prefix}progress-striped,${prefix}progress-striped ${prefix}progress-animated|}">`,
                `\t<div class="${prefix}progress-bar \${3|,${prefix}progress-bar-success,${prefix}progress-bar-warning,${prefix}progress-bar-danger|}" style="width: \${4:50}%"></div>`,
                `</div>`
            ],
            "description": "Progress bar with size and animation options"
        },
        "Skopos Modal Structure": {
            "prefix": `${prefix}modal`,
            "body": [
                `<div id="\${1:myModal}" class="${prefix}modal-overlay">`,
                `\t<div class="${prefix}modal">`,
                `\t\t<div class="${prefix}modal-header">`,
                `\t\t\t<h3 class="${prefix}text-lg ${prefix}font-bold">\${2:Modal Title}</h3>`,
                `\t\t</div>`,
                `\t\t<div class="${prefix}modal-body">`,
                `\t\t\t<p>\${3:Content...}</p>`,
                `\t\t</div>`,
                `\t\t<div class="${prefix}modal-footer">`,
                `\t\t\t<button class="${prefix}btn ${prefix}btn-ghost" onclick="closeModal()">Cancel</button>`,
                `\t\t\t<button class="${prefix}btn ${prefix}bg-brand ${prefix}text-on-brand">Confirm</button>`,
                `\t\t</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Modal overlay structure"
        },
        "Skopos Accordion Item": {
            "prefix": `${prefix}accordion`,
            "body": [
                `<div class="${prefix}accordion-item">`,
                `\t<button class="${prefix}accordion-header" onclick="this.parentElement.classList.toggle('${prefix}accordion-open')">`,
                `\t\t<span>\${1:Title}</span>`,
                `\t\t<span class="${prefix}accordion-icon">▼</span>`,
                `\t</button>`,
                `\t<div class="${prefix}accordion-content">`,
                `\t\t<div class="${prefix}accordion-inner">`,
                `\t\t\t\${2:Content goes here...}`,
                `\t\t</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Collapsible accordion item"
        },
        "Skopos Tabs Structure": {
            "prefix": `${prefix}tabs`,
            "body": [
                `<div class="${prefix}tabs-list">`,
                `\t<button class="${prefix}tab ${prefix}tab-active" onclick="openTab(event, '\${1:tab1}')">\${2:Tab 1}</button>`,
                `\t<button class="${prefix}tab" onclick="openTab(event, '\${3:tab2}')">\${4:Tab 2}</button>`,
                `</div>`,
                `<div id="\${1:tab1}" class="${prefix}tab-panel ${prefix}tab-panel-active">`,
                `\t\${5:Content 1}`,
                `</div>`,
                `<div id="\${3:tab2}" class="${prefix}tab-panel">`,
                `\t\${6:Content 2}`,
                `</div>`
            ],
            "description": "Tabbed interface structure"
        },
        "Skopos Toast Container": {
            "prefix": `${prefix}toast-container`,
            "body": [
                `<div id="toast-container" class="${prefix}toast-container ${prefix}toast-\${1|top-right,top-left,top-center,bottom-right,bottom-left,bottom-center|}"></div>`
            ],
            "description": "Fixed container for positioning toasts"
        },
        "Skopos Toast": {
            "prefix": `${prefix}toast`,
            "body": [
                `<div class="${prefix}toast ${prefix}toast-\${1|success,danger,warning,info|}">`,
                `\t<div>`,
                `\t\t<h4 class="${prefix}font-bold">\${2:Title}</h4>`,
                `\t\t<p class="${prefix}text-sm ${prefix}text-muted">\${3:Message}</p>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Toast notification"
        },
        "Skopos Tooltip": {
            "prefix": `${prefix}tooltip`,
            "body": [
                `<span class="${prefix}tooltip">`,
                `\t\${1:Hover Me}`,
                `\t<span class="${prefix}tooltip-content">\${2:Tooltip Text}</span>`,
                `</span>`
            ],
            "description": "Hoverable tooltip"
        },
        "Skopos Breadcrumb": {
            "prefix": `${prefix}breadcrumb`,
            "body": [
                `<nav aria-label="breadcrumb">`,
                `\t<ol class="${prefix}breadcrumb">`,
                `\t\t<li class="${prefix}breadcrumb-item"><a href="#">Home</a></li>`,
                `\t\t<li class="${prefix}breadcrumb-item"><a href="#">Library</a></li>`,
                `\t\t<li class="${prefix}breadcrumb-item" aria-current="page">Data</li>`,
                `\t</ol>`,
                `</nav>`
            ],
            "description": "Navigation hierarchy"
        },
        "Skopos Skeleton Card": {
            "prefix": `${prefix}skeleton-card`,
            "body": [
                `<div class="${prefix}card ${prefix}p-4 ${prefix}flex ${prefix}gap-4">`,
                `\t<div class="${prefix}skeleton ${prefix}skeleton-circle" style="width: 3rem; height: 3rem;"></div>`,
                `\t<div style="flex: 1;">`,
                `\t\t<div class="${prefix}skeleton ${prefix}skeleton-text" style="width: 75%;"></div>`,
                `\t\t<div class="${prefix}skeleton ${prefix}skeleton-text" style="width: 50%;"></div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Loading state placeholder"
        },
        "Skopos Table": {
            "prefix": `${prefix}table`,
            "body": [
                `<div class="${prefix}table-container">`,
                `\t<table class="${prefix}table ${prefix}table-hover">`,
                `\t\t<thead>`,
                `\t\t\t<tr>`,
                `\t\t\t\t<th>Name</th>`,
                `\t\t\t\t<th>Status</th>`,
                `\t\t\t\t<th>Action</th>`,
                `\t\t\t</tr>`,
                `\t\t</thead>`,
                `\t\t<tbody>`,
                `\t\t\t<tr>`,
                `\t\t\t\t<td>Item 1</td>`,
                `\t\t\t\t<td><span class="${prefix}badge ${prefix}bg-success ${prefix}text-on-success">Active</span></td>`,
                `\t\t\t\t<td><button class="${prefix}btn ${prefix}btn-ghost ${prefix}p-1">Edit</button></td>`,
                `\t\t\t</tr>`,
                `\t\t</tbody>`,
                `\t</table>`,
                `</div>`
            ],
            "description": "Responsive data table"
        },
        "Skopos Dropdown": {
            "prefix": `${prefix}dropdown`,
            "body": [
                `<div class="${prefix}dropdown">`,
                `\t<button class="${prefix}btn ${prefix}bg-surface-elevated ${prefix}shadow-1" onclick="this.parentElement.classList.toggle('${prefix}dropdown-open')">`,
                `\t\tOptions ▼`,
                `\t</button>`,
                `\t<div class="${prefix}dropdown-menu">`,
                `\t\t<a href="#" class="${prefix}dropdown-item">Edit Profile</a>`,
                `\t\t<a href="#" class="${prefix}dropdown-item">Settings</a>`,
                `\t\t<div class="${prefix}dropdown-divider"></div>`,
                `\t\t<a href="#" class="${prefix}dropdown-item ${prefix}text-danger">Delete</a>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Toggleable dropdown menu"
        },
        "Skopos Pagination": {
            "prefix": `${prefix}pagination`,
            "body": [
                `<ul class="${prefix}pagination">`,
                `\t<li class="${prefix}page-item ${prefix}page-item-disabled"><a class="${prefix}page-link" href="#">«</a></li>`,
                `\t<li class="${prefix}page-item ${prefix}page-item-active"><a class="${prefix}page-link" href="#">1</a></li>`,
                `\t<li class="${prefix}page-item"><a class="${prefix}page-link" href="#">2</a></li>`,
                `\t<li class="${prefix}page-item"><a class="${prefix}page-link" href="#">3</a></li>`,
                `\t<li class="${prefix}page-item"><a class="${prefix}page-link" href="#">»</a></li>`,
                `</ul>`
            ],
            "description": "Page navigation"
        },
        "Skopos Navbar": {
            "prefix": `${prefix}navbar`,
            "body": [
                `<nav class="${prefix}navbar ${prefix}navbar-fixed">`,
                `\t<a href="#" class="${prefix}navbar-brand">`,
                `\t\t<span class="${prefix}font-bold">Brand</span>`,
                `\t</a>`,
                `\t<ul class="${prefix}navbar-nav">`,
                `\t\t<li><a href="#" class="${prefix}btn ${prefix}btn-ghost">Home</a></li>`,
                `\t\t<li><a href="#" class="${prefix}btn ${prefix}btn-ghost">About</a></li>`,
                `\t</ul>`,
                `</nav>`
            ],
            "description": "Responsive navigation bar"
        },
        "Skopos Drawer": {
            "prefix": `${prefix}drawer`,
            "body": [
                `<div id="myDrawer" class="${prefix}drawer-overlay">`,
                `\t<aside class="${prefix}drawer">`,
                `\t\t<div class="${prefix}drawer-header">`,
                `\t\t\t<h3 class="${prefix}font-bold">Menu</h3>`,
                `\t\t\t<button class="${prefix}btn ${prefix}btn-ghost ${prefix}p-1" onclick="closeDrawer()">✕</button>`,
                `\t\t</div>`,
                `\t\t<div class="${prefix}drawer-body">`,
                `\t\t\t\${1:Content}`,
                `\t\t</div>`,
                `\t</aside>`,
                `</div>`
            ],
            "description": "Off-canvas sidebar"
        },
        "Skopos Loader Spinner": {
            "prefix": `${prefix}loader-spinner`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-spinner"></div>`
            ],
            "description": "Spinning circle loader"
        },
        "Skopos Loader Dots": {
            "prefix": `${prefix}loader-dots`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-dots"><span></span></div>`
            ],
            "description": "Bouncing dots loader"
        },
        "Skopos Loader Bars": {
            "prefix": `${prefix}loader-bars`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-bars">`,
                `\t<span></span><span></span><span></span><span></span><span></span>`,
                `</div>`
            ],
            "description": "Wave bars loader"
        },
        "Skopos Loader Pulse": {
            "prefix": `${prefix}loader-pulse`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-pulse"></div>`
            ],
            "description": "Pulsing circle loader"
        },
        "Skopos Loader Orbit": {
            "prefix": `${prefix}loader-orbit`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-orbit"></div>`
            ],
            "description": "Orbiting dot loader"
        },
        "Skopos Loader Flip": {
            "prefix": `${prefix}loader-flip`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-flip"></div>`
            ],
            "description": "Flipping square loader"
        },
        "Skopos Loader Squares": {
            "prefix": `${prefix}loader-squares`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-squares">`,
                `\t<span></span><span></span><span></span><span></span>`,
                `</div>`
            ],
            "description": "Alternating squares loader"
        },
        "Skopos Loader Ripple": {
            "prefix": `${prefix}loader-ripple`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-ripple"></div>`
            ],
            "description": "Ripple effect loader"
        },
        "Skopos Loader Bounce": {
            "prefix": `${prefix}loader-bounce`,
            "body": [
                `<div class="${prefix}loader ${prefix}loader-bounce"></div>`
            ],
            "description": "Bouncing ball loader"
        },
        "Skopos Steps": {
            "prefix": `${prefix}steps`,
            "body": [
                `<div class="${prefix}steps">`,
                `\t<div class="${prefix}step-item ${prefix}step-completed">`,
                `\t\t<div class="${prefix}step-marker">✓</div>`,
                `\t\t<div class="${prefix}step-content">`,
                `\t\t\t<div class="${prefix}step-title">Cart</div>`,
                `\t\t</div>`,
                `\t</div>`,
                `\t<div class="${prefix}step-item ${prefix}step-active">`,
                `\t\t<div class="${prefix}step-marker">2</div>`,
                `\t\t<div class="${prefix}step-content">`,
                `\t\t\t<div class="${prefix}step-title">Shipping</div>`,
                `\t\t</div>`,
                `\t</div>`,
                `\t<div class="${prefix}step-item">`,
                `\t\t<div class="${prefix}step-marker">3</div>`,
                `\t\t<div class="${prefix}step-content">`,
                `\t\t\t<div class="${prefix}step-title">Payment</div>`,
                `\t\t</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Progress steps"
        },
        "Skopos Timeline": {
            "prefix": `${prefix}timeline`,
            "body": [
                `<ul class="${prefix}timeline">`,
                `\t<li class="${prefix}timeline-item">`,
                `\t\t<div class="${prefix}timeline-marker"></div>`,
                `\t\t<div class="${prefix}timeline-content">`,
                `\t\t\t<span class="${prefix}timeline-date">\${1:2 hours ago}</span>`,
                `\t\t\t<h4 class="${prefix}font-bold">\${2:Event Title}</h4>`,
                `\t\t\t<p class="${prefix}text-sm">\${3:Description...}</p>`,
                `\t\t</div>`,
                `\t</li>`,
                `</ul>`
            ],
            "description": "Activity timeline"
        },
        "Skopos Statistic": {
            "prefix": `${prefix}stat`,
            "body": [
                `<div class="${prefix}stat">`,
                `\t<div class="${prefix}stat-label">\${1:Total Views}</div>`,
                `\t<div class="${prefix}stat-value">\${2:89,400}</div>`,
                `\t<div class="${prefix}stat-desc ${prefix}stat-trend-up">↗︎ \${3:12%} more than last month</div>`,
                `</div>`
            ],
            "description": "KPI Statistic block"
        },
        "Skopos Select": {
            "prefix": `${prefix}select`,
            "body": [
                `<select class="${prefix}select">`,
                `\t<option selected disabled>\${1:Select an option}</option>`,
                `\t<option value="1">Option 1</option>`,
                `\t<option value="2">Option 2</option>`,
                `</select>`
            ],
            "description": "Styled native select dropdown"
        },
        "Skopos Checkbox": {
            "prefix": `${prefix}checkbox`,
            "body": [
                `<label class="${prefix}checkbox-label">`,
                `\t<input type="checkbox" class="${prefix}checkbox">`,
                `\t<span>\${1:Accept terms}</span>`,
                `</label>`
            ],
            "description": "Custom animated checkbox"
        },
        "Skopos Empty State": {
            "prefix": `${prefix}empty`,
            "body": [
                `<div class="${prefix}empty">`,
                `\t<div class="${prefix}empty-icon">📂</div>`,
                `\t<h3 class="${prefix}empty-title">\${1:No data found}</h3>`,
                `\t<p class="${prefix}empty-description">\${2:Get started by creating a new item.}</p>`,
                `\t<div class="${prefix}empty-actions">`,
                `\t\t<button class="${prefix}btn ${prefix}bg-brand ${prefix}text-on-brand">\${3:Create Item}</button>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Placeholder for empty data"
        },
        "Skopos Textarea": {
            "prefix": `${prefix}textarea`,
            "body": [
                `<textarea class="${prefix}textarea" rows="\${1:4}" placeholder="\${2:Enter description...}"></textarea>`
            ],
            "description": "Resizable text area"
        },
        "Skopos Radio Group": {
            "prefix": `${prefix}radio`,
            "body": [
                `<div class="${prefix}flex ${prefix}flex-col ${prefix}gap-2">`,
                `\t<label class="${prefix}radio-label">`,
                `\t\t<input type="radio" name="\${1:group1}" class="${prefix}radio" checked>`,
                `\t\t<span>\${2:Option A}</span>`,
                `\t</label>`,
                `\t<label class="${prefix}radio-label">`,
                `\t\t<input type="radio" name="\${1:group1}" class="${prefix}radio">`,
                `\t\t<span>\${3:Option B}</span>`,
                `\t</label>`,
                `</div>`
            ],
            "description": "Radio button group"
        },
        "Skopos Chip": {
            "prefix": `${prefix}chip`,
            "body": [
                `<span class="${prefix}chip">`,
                `\t\${1:Label}`,
                `\t<button class="${prefix}chip-close">×</button>`,
                `</span>`
            ],
            "description": "Interactive tag/chip"
        },
        "Skopos Slider": {
            "prefix": `${prefix}slider`,
            "body": [
                `<label class="${prefix}block ${prefix}text-sm ${prefix}font-bold ${prefix}mb-2">\${1:Volume}</label>`,
                `<input type="range" class="${prefix}slider" min="0" max="100" value="50">`
            ],
            "description": "Custom range slider"
        },
        "Skopos File Upload": {
            "prefix": `${prefix}file`,
            "body": [
                `<div class="${prefix}file-dropzone">`,
                `\t<input type="file" class="${prefix}file-input">`,
                `\t<div class="${prefix}file-icon">☁️</div>`,
                `\t<div class="${prefix}file-text">\${1:Click to upload or drag and drop}</div>`,
                `\t<div class="${prefix}file-hint">\${2:SVG, PNG, JPG or GIF (max. 800x400px)}</div>`,
                `</div>`
            ],
            "description": "Drag and drop file area"
        },
        "Skopos Divider": {
            "prefix": `${prefix}divider`,
            "body": [
                `<div class="${prefix}divider">\${1:OR}</div>`
            ],
            "description": "Horizontal separator with optional text"
        },
        "Skopos Carousel": {
            "prefix": `${prefix}carousel`,
            "body": [
                `<div class="${prefix}carousel">`,
                `\t<div class="${prefix}carousel-item ${prefix}carousel-item-sm">`,
                `\t\t<div class="${prefix}card ${prefix}p-6">Item 1</div>`,
                `\t</div>`,
                `\t<div class="${prefix}carousel-item ${prefix}carousel-item-sm">`,
                `\t\t<div class="${prefix}card ${prefix}p-6">Item 2</div>`,
                `\t</div>`,
                `\t<div class="${prefix}carousel-item ${prefix}carousel-item-sm">`,
                `\t\t<div class="${prefix}card ${prefix}p-6">Item 3</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Horizontal scrolling container"
        },
        "Skopos Rating": {
            "prefix": `${prefix}rating`,
            "body": [
                `<div class="${prefix}rating">`,
                `\t`,
                `\t<input type="radio" name="rate" id="star5" class="${prefix}rating-input" value="5"><label for="star5" class="${prefix}rating-star">★</label>`,
                `\t<input type="radio" name="rate" id="star4" class="${prefix}rating-input" value="4"><label for="star4" class="${prefix}rating-star">★</label>`,
                `\t<input type="radio" name="rate" id="star3" class="${prefix}rating-input" value="3"><label for="star3" class="${prefix}rating-star">★</label>`,
                `\t<input type="radio" name="rate" id="star2" class="${prefix}rating-input" value="2"><label for="star2" class="${prefix}rating-star">★</label>`,
                `\t<input type="radio" name="rate" id="star1" class="${prefix}rating-input" value="1"><label for="star1" class="${prefix}rating-star">★</label>`,
                `</div>`
            ],
            "description": "5-star rating input"
        },
        "Skopos Kbd": {
            "prefix": `${prefix}kbd`,
            "body": [
                `<span class="${prefix}kbd-group">`,
                `\t<kbd class="${prefix}kbd">Ctrl</kbd>`,
                `\t<span>+</span>`,
                `\t<kbd class="${prefix}kbd">K</kbd>`,
                `</span>`
            ],
            "description": "Keyboard shortcut visual"
        },
        "Skopos List Group": {
            "prefix": `${prefix}list-group`,
            "body": [
                `<div class="${prefix}list-group">`,
                `\t<a href="#" class="${prefix}list-group-item ${prefix}list-group-item-active">Profile</a>`,
                `\t<a href="#" class="${prefix}list-group-item">Messages</a>`,
                `\t<a href="#" class="${prefix}list-group-item">Settings</a>`,
                `</div>`
            ],
            "description": "Vertical list of items"
        },
        "Skopos Popover": {
            "prefix": `${prefix}popover`,
            "body": [
                `<div class="${prefix}popover-wrapper">`,
                `\t<button class="${prefix}btn ${prefix}btn-outline" onclick="event.stopPropagation(); this.parentElement.classList.toggle('${prefix}popover-open')">Click Me</button>`,
                `\t<div class="${prefix}popover">`,
                `\t\t<h3 class="${prefix}popover-header">\${1:Title}</h3>`,
                `\t\t<div class="${prefix}popover-body">`,
                `\t\t\t\${2:Content goes here...}`,
                `\t\t</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Click-triggered context box"
        },
        "Skopos Hero": {
            "prefix": `${prefix}hero`,
            "body": [
                `<section class="${prefix}hero ${prefix}hero-lg">`,
                `\t<h1 class="${prefix}hero-title">\${1:Build Faster}</h1>`,
                `\t<p class="${prefix}hero-subtitle">\${2:Create stunning apps with SkoposCSS.}</p>`,
                `\t<div class="${prefix}hero-actions">`,
                `\t\t<button class="${prefix}btn ${prefix}bg-brand ${prefix}text-on-brand">\${3:Get Started}</button>`,
                `\t\t<button class="${prefix}btn ${prefix}btn-outline">\${4:Documentation}</button>`,
                `\t</div>`,
                `</section>`
            ],
            "description": "Large marketing banner"
        },
        "Skopos Code Block": {
            "prefix": `${prefix}code`,
            "body": [
                `<pre class="${prefix}code-block">`,
                `<code><span class="${prefix}code-keyword">const</span> <span class="${prefix}code-function">init</span> = () => {`,
                `  <span class="${prefix}code-keyword">return</span> <span class="${prefix}code-string">"Hello World"</span>;`,
                `};</code>`,
                `</pre>`
            ],
            "description": "Syntax highlighted code block"
        },
        "Skopos Ribbon": {
            "prefix": `${prefix}ribbon`,
            "body": [
                `<div class="${prefix}ribbon \${1|${prefix}ribbon-danger,${prefix}ribbon-success,${prefix}ribbon-warning|} \${2|,${prefix}ribbon-left,${prefix}ribbon-bottom|}">\${3:SALE}</div>`
            ],
            "description": "Corner ribbon label with position variants"
        },
        "Skopos Avatar Group": {
            "prefix": `${prefix}avatar-group`,
            "body": [
                `<div class="${prefix}avatar-group">`,
                `\t<div class="${prefix}avatar"><img src="https://i.pravatar.cc/100?img=1"></div>`,
                `\t<div class="${prefix}avatar"><img src="https://i.pravatar.cc/100?img=2"></div>`,
                `\t<div class="${prefix}avatar"><img src="https://i.pravatar.cc/100?img=3"></div>`,
                `\t<div class="${prefix}avatar ${prefix}avatar-counter">+3</div>`,
                `</div>`
            ],
            "description": "Stacked avatars with counter"
        },
        "Skopos Input Group": {
            "prefix": `${prefix}input-group`,
            "body": [
                `<div class="${prefix}input-group">`,
                `\t<span class="${prefix}input-addon">https://</span>`,
                `\t<input type="text" class="${prefix}input" placeholder="example.com">`,
                `\t<button class="${prefix}btn ${prefix}bg-brand ${prefix}text-on-brand">Go</button>`,
                `</div>`
            ],
            "description": "Input with attached buttons/labels"
        },
        "Skopos Chat Message": {
            "prefix": `${prefix}chat`,
            "body": [
                `<div class="${prefix}chat-message ${prefix}chat-start">`,
                `\t<div class="${prefix}avatar ${prefix}avatar-sm"><img src="https://i.pravatar.cc/100"></div>`,
                `\t<div>`,
                `\t\t<div class="${prefix}chat-bubble">\${1:Hello there!}</div>`,
                `\t\t<div class="${prefix}chat-footer">\${2:10:00 AM}</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Chat bubble layout"
        },
        "Skopos Calendar": {
            "prefix": `${prefix}calendar`,
            "body": [
                `<div class="${prefix}calendar">`,
                `\t<div class="${prefix}calendar-header">`,
                `\t\t<span>\${1:October 2024}</span>`,
                `\t\t<div class="${prefix}flex ${prefix}gap-2">`,
                `\t\t\t<button class="${prefix}btn ${prefix}btn-ghost ${prefix}p-0 ${prefix}h-6 ${prefix}w-6">&lt;</button>`,
                `\t\t\t<button class="${prefix}btn ${prefix}btn-ghost ${prefix}p-0 ${prefix}h-6 ${prefix}w-6">&gt;</button>`,
                `\t\t</div>`,
                `\t</div>`,
                `\t<div class="${prefix}calendar-grid">`,
                `\t\t<span class="${prefix}calendar-day-label">S</span>`,
                `\t\t<span class="${prefix}calendar-day-label">M</span>`,
                `\t\t<span class="${prefix}calendar-day">1</span>`,
                `\t\t<span class="${prefix}calendar-day ${prefix}calendar-selected">2</span>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Date picker calendar widget"
        },
        "Skopos Bottom Sheet": {
            "prefix": `${prefix}sheet`,
            "body": [
                `<div class="${prefix}drawer-overlay" id="sheet-overlay" onclick="this.classList.remove('${prefix}drawer-open'); document.getElementById('sheet').classList.remove('${prefix}sheet-open')">`,
                `\t<div class="${prefix}sheet" id="sheet">`,
                `\t\t<div class="${prefix}sheet-handle"></div>`,
                `\t\t<div class="${prefix}sheet-body">`,
                `\t\t\t<h3 class="${prefix}font-bold ${prefix}text-lg ${prefix}mb-4">\${1:Options}</h3>`,
                `\t\t\t\${2:Content...}`,
                `\t\t</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Mobile bottom sheet panel"
        },
        "Skopos Select": {
            "prefix": `${prefix}select`,
            "body": [
                `<select class="${prefix}select">`,
                `\t<option selected disabled>\${1:Select an option}</option>`,
                `\t<option value="1">Option 1</option>`,
                `\t<option value="2">Option 2</option>`,
                `</select>`
            ],
            "description": "Native styled select"
        },
        "Skopos Checkbox": {
            "prefix": `${prefix}checkbox`,
            "body": [
                `<label class="${prefix}checkbox-label">`,
                `\t<input type="checkbox" class="${prefix}checkbox">`,
                `\t<span>\${1:Label}</span>`,
                `</label>`
            ],
            "description": "Custom checkbox"
        },
        "Skopos Radio": {
            "prefix": `${prefix}radio`,
            "body": [
                `<label class="${prefix}radio-label">`,
                `\t<input type="radio" name="\${1:group}" class="${prefix}radio">`,
                `\t<span>\${2:Option}</span>`,
                `</label>`
            ],
            "description": "Custom radio button"
        },
        "Skopos Textarea": {
            "prefix": `${prefix}textarea`,
            "body": [
                `<textarea class="${prefix}textarea" rows="\${1:4}" placeholder="\${2:Type here...}"></textarea>`
            ],
            "description": "Resizable textarea"
        },
        "Skopos Steps": {
            "prefix": `${prefix}steps`,
            "body": [
                `<div class="${prefix}steps">`,
                `\t<div class="${prefix}step-item ${prefix}step-completed">`,
                `\t\t<div class="${prefix}step-marker">✓</div>`,
                `\t\t<div class="${prefix}step-content">`,
                `\t\t\t<div class="${prefix}step-title">Step 1</div>`,
                `\t\t</div>`,
                `\t</div>`,
                `\t<div class="${prefix}step-item ${prefix}step-active">`,
                `\t\t<div class="${prefix}step-marker">2</div>`,
                `\t\t<div class="${prefix}step-content">`,
                `\t\t\t<div class="${prefix}step-title">Step 2</div>`,
                `\t\t</div>`,
                `\t</div>`,
                `\t<div class="${prefix}step-item">`,
                `\t\t<div class="${prefix}step-marker">3</div>`,
                `\t\t<div class="${prefix}step-content">`,
                `\t\t\t<div class="${prefix}step-title">Step 3</div>`,
                `\t\t</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Progress steps"
        },
        "Skopos Stepper": {
            "prefix": `${prefix}stepper`,
            "body": [
                `<div class="${prefix}stepper">`,
                `\t<button class="${prefix}stepper-btn" onclick="this.nextElementSibling.stepDown()">-</button>`,
                `\t<input type="number" class="${prefix}stepper-input" value="1" min="0">`,
                `\t<button class="${prefix}stepper-btn" onclick="this.previousElementSibling.stepUp()">+</button>`,
                `</div>`
            ],
            "description": "Numeric quantity input"
        },
        "Skopos Tree View": {
            "prefix": `${prefix}tree`,
            "body": [
                `<ul class="${prefix}tree">`,
                `\t<li class="${prefix}tree-item ${prefix}tree-open">`,
                `\t\t<div class="${prefix}tree-content" onclick="this.parentElement.classList.toggle('${prefix}tree-open')">`,
                `\t\t\t<span class="${prefix}tree-toggle">▶</span>`,
                `\t\t\t<span>📁 \${1:Folder}</span>`,
                `\t\t</div>`,
                `\t\t<ul class="${prefix}tree-children">`,
                `\t\t\t<li class="${prefix}tree-item ${prefix}tree-file">`,
                `\t\t\t\t<div class="${prefix}tree-content">`,
                `\t\t\t\t\t<span class="${prefix}tree-toggle"></span>`,
                `\t\t\t\t\t<span>📄 \${2:File.txt}</span>`,
                `\t\t\t\t</div>`,
                `\t\t\t</li>`,
                `\t\t</ul>`,
                `\t</li>`,
                `</ul>`
            ],
            "description": "Hierarchical tree list"
        },
        "Skopos Description List": {
            "prefix": `${prefix}dl`,
            "body": [
                `<dl class="${prefix}dl ${prefix}dl-bordered">`,
                `\t<dt class="${prefix}dt">\${1:Label}</dt>`,
                `\t<dd class="${prefix}dd">\${2:Value}</dd>`,
                `\t<dt class="${prefix}dt">\${3:Label}</dt>`,
                `\t<dd class="${prefix}dd">\${4:Value}</dd>`,
                `</dl>`
            ],
            "description": "Key-value data list"
        },
        "Skopos Result": {
            "prefix": `${prefix}result`,
            "body": [
                `<div class="${prefix}result">`,
                `\t<div class="${prefix}result-icon ${prefix}result-success">🎉</div>`,
                `\t<h2 class="${prefix}result-title">\${1:Success!}</h2>`,
                `\t<p class="${prefix}result-desc">\${2:Operation completed successfully.}</p>`,
                `\t<div class="${prefix}result-actions">`,
                `\t\t<button class="${prefix}btn ${prefix}bg-brand ${prefix}text-on-brand">Continue</button>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Feedback status screen"
        },
        "Skopos Ratio": {
            "prefix": `${prefix}ratio`,
            "body": [
                `<div class="${prefix}ratio ${prefix}ratio-16x9">`,
                `\t<iframe src="\${1:https://www.youtube.com/embed/...}" frameborder="0" allowfullscreen></iframe>`,
                `</div>`
            ],
            "description": "Aspect ratio container"
        },
        "Skopos Blockquote": {
            "prefix": `${prefix}blockquote`,
            "body": [
                `<blockquote class="${prefix}blockquote">`,
                `\t<p class="${prefix}mb-2">\${1:Design is not just what it looks like and feels like. Design is how it works.}</p>`,
                `\t<footer class="${prefix}blockquote-footer">\${2:Steve Jobs}</footer>`,
                `</blockquote>`
            ],
            "description": "Styled quote block"
        },
        "Skopos Highlight": {
            "prefix": `${prefix}highlight`,
            "body": [
                `<span class="${prefix}highlight">\${1:highlighted text}</span>`
            ],
            "description": "Marked text"
        },
        "Skopos Masonry Grid": {
            "prefix": `${prefix}masonry`,
            "body": [
                `<div class="${prefix}masonry">`,
                `\t<div class="${prefix}masonry-item ${prefix}card ${prefix}p-4">Item 1</div>`,
                `\t<div class="${prefix}masonry-item ${prefix}card ${prefix}p-4">Item 2</div>`,
                `\t<div class="${prefix}masonry-item ${prefix}card ${prefix}p-4">Item 3</div>`,
                `</div>`
            ],
            "description": "Pinterest-style layout"
        },
        "Skopos Tag Input": {
            "prefix": `${prefix}tag-input`,
            "body": [
                `<div class="${prefix}tag-input-container" onclick="this.querySelector('input').focus()">`,
                `\t<span class="${prefix}chip">React <button class="${prefix}chip-close">×</button></span>`,
                `\t<span class="${prefix}chip">Vue <button class="${prefix}chip-close">×</button></span>`,
                `\t<input type="text" class="${prefix}tag-input" placeholder="Add tag...">`,
                `</div>`
            ],
            "description": "Input for multiple tags"
        },
        "Skopos Upload Item": {
            "prefix": `${prefix}upload-item`,
            "body": [
                `<div class="${prefix}upload-item">`,
                `\t<div class="${prefix}upload-icon">📄</div>`,
                `\t<div class="${prefix}upload-info">`,
                `\t\t<div class="${prefix}upload-name">\${1:document.pdf}</div>`,
                `\t\t<div class="${prefix}upload-meta">\${2:2.4 MB} • \${3:Uploading...}</div>`,
                `\t</div>`,
                `\t<button class="${prefix}upload-action">✕</button>`,
                `\t<div class="${prefix}upload-progress-bar" style="width: \${4:45}%"></div>`,
                `</div>`
            ],
            "description": "File upload status item"
        },
        "Skopos Pin Input": {
            "prefix": `${prefix}pin`,
            "body": [
                `<div class="${prefix}pin-container">`,
                `\t<input type="text" class="${prefix}pin-input" maxlength="1">`,
                `\t<input type="text" class="${prefix}pin-input" maxlength="1">`,
                `\t<input type="text" class="${prefix}pin-input" maxlength="1">`,
                `\t<input type="text" class="${prefix}pin-input" maxlength="1">`,
                `</div>`
            ],
            "description": "OTP/2FA code inputs"
        },
        "Skopos Scroll Area": {
            "prefix": `${prefix}scroll-area`,
            "body": [
                `<div class="${prefix}scroll-area" style="height: 200px;">`,
                `\t\${1:Long content goes here...}`,
                `</div>`
            ],
            "description": "Custom scrollbar container"
        },
        "Skopos Status Dot": {
            "prefix": `${prefix}status-dot`,
            "body": [
                `<span class="${prefix}status-dot ${prefix}status-dot-success ${prefix}status-pulse"></span>`
            ],
            "description": "Status indicator with pulse"
        },
        "Skopos Browser Mockup (macOS)": {
            "prefix": `${prefix}mockup-browser-mac`,
            "body": [
                `<div class="${prefix}mockup ${prefix}mockup-browser">`,
                `\t<div class="${prefix}mockup-browser-toolbar">`,
                `\t\t<div class="${prefix}mockup-dot ${prefix}mockup-dot-red"></div>`,
                `\t\t<div class="${prefix}mockup-dot ${prefix}mockup-dot-yellow"></div>`,
                `\t\t<div class="${prefix}mockup-dot ${prefix}mockup-dot-green"></div>`,
                `\t\t<div class="${prefix}mockup-url"></div>`,
                `\t</div>`,
                `\t<div class="${prefix}mockup-content ${prefix}p-4">`,
                `\t\t\${1:Content}`,
                `\t</div>`,
                `</div>`
            ],
            "description": "macOS browser window mockup with traffic lights"
        },
        "Skopos Browser Mockup (Windows)": {
            "prefix": `${prefix}mockup-browser-win`,
            "body": [
                `<div class="${prefix}mockup ${prefix}mockup-browser ${prefix}mockup-browser-windows">`,
                `\t<div class="${prefix}mockup-browser-toolbar">`,
                `\t\t<div class="${prefix}mockup-url"></div>`,
                `\t\t<button class="${prefix}mockup-button">_</button>`,
                `\t\t<button class="${prefix}mockup-button">□</button>`,
                `\t\t<button class="${prefix}mockup-button close">✕</button>`,
                `\t</div>`,
                `\t<div class="${prefix}mockup-content ${prefix}p-4">`,
                `\t\t\${1:Content}`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Windows browser window mockup"
        },
        "Skopos Phone Mockup (iPhone Dynamic Island)": {
            "prefix": `${prefix}mockup-iphone`,
            "body": [
                `<div class="${prefix}mockup ${prefix}mockup-phone">`,
                `\t<div class="${prefix}mockup-phone-dynamic-island"></div>`,
                `\t<div class="${prefix}mockup-content" style="height: 500px;">`,
                `\t\t\${1:iPhone content}`,
                `\t</div>`,
                `</div>`
            ],
            "description": "iPhone mockup with Dynamic Island notch"
        },
        "Skopos Phone Mockup (Android Punch Hole)": {
            "prefix": `${prefix}mockup-android`,
            "body": [
                `<div class="${prefix}mockup ${prefix}mockup-phone">`,
                `\t<div class="${prefix}mockup-phone-punch-hole"></div>`,
                `\t<div class="${prefix}mockup-content" style="height: 500px;">`,
                `\t\t\${1:Android content}`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Android mockup with punch hole camera"
        },
        "Skopos Command Palette": {
            "prefix": `${prefix}palette`,
            "body": [
                `<div class="${prefix}palette-overlay" id="palette">`,
                `\t<div class="${prefix}palette">`,
                `\t\t<div class="${prefix}palette-header">`,
                `\t\t\t<span>🔍</span>`,
                `\t\t\t<input type="text" class="${prefix}palette-input" placeholder="Search commands..." autofocus>`,
                `\t\t\t<button class="${prefix}btn ${prefix}btn-ghost ${prefix}btn-sm" onclick="document.getElementById('palette').classList.remove('${prefix}palette-overlay-open')">Esc</button>`,
                `\t\t</div>`,
                `\t\t<div class="${prefix}palette-body">`,
                `\t\t\t<div class="${prefix}palette-group">`,
                `\t\t\t\t<div class="${prefix}palette-label">Actions</div>`,
                `\t\t\t\t<a href="#" class="${prefix}palette-item ${prefix}palette-item-active">`,
                `\t\t\t\t\t<span>Create New Project</span>`,
                `\t\t\t\t\t<span class="${prefix}palette-shortcut">⌘N</span>`,
                `\t\t\t\t</a>`,
                `\t\t\t</div>`,
                `\t\t</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Cmd+K search modal"
        },
        "Skopos Corner Widget": {
            "prefix": `${prefix}widget`,
            "body": [
                `<div class="${prefix}widget" id="support-widget">`,
                `\t<div class="${prefix}widget-header">`,
                `\t\t<span class="${prefix}font-bold">Support</span>`,
                `\t\t<button class="${prefix}btn ${prefix}btn-ghost ${prefix}text-on-brand" onclick="document.getElementById('support-widget').classList.remove('${prefix}widget-open')">✕</button>`,
                `\t</div>`,
                `\t<div class="${prefix}widget-body">`,
                `\t\t\${1:Content}`,
                `\t</div>`,
                `\t<div class="${prefix}widget-footer">`,
                `\t\t<input class="${prefix}input ${prefix}w-full" placeholder="Type a message...">`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Floating bottom-right window"
        },
        "Skopos Image Compare": {
            "prefix": `${prefix}compare`,
            "body": [
                `<div class="${prefix}compare" onmousemove="this.style.setProperty('--v-pos', (event.offsetX / this.offsetWidth * 100) + '%')">`,
                `\t<img src="\${1:after.jpg}" class="${prefix}compare-img">`,
                `\t<div class="${prefix}compare-overlay" style="background-image: url('\${2:before.jpg}')"></div>`,
                `\t<div class="${prefix}compare-handle"></div>`,
                `</div>`
            ],
            "description": "Before/After image slider"
        },
        "Skopos Transfer List": {
            "prefix": `${prefix}transfer`,
            "body": [
                `<div class="${prefix}transfer">`,
                `\t<div class="${prefix}transfer-panel">`,
                `\t\t<div class="${prefix}transfer-header">Available <span class="${prefix}badge">3</span></div>`,
                `\t\t<div class="${prefix}transfer-body">`,
                `\t\t\t<div class="${prefix}transfer-item">Item 1</div>`,
                `\t\t\t<div class="${prefix}transfer-item">Item 2</div>`,
                `\t\t</div>`,
                `\t</div>`,
                `\t<div class="${prefix}transfer-actions">`,
                `\t\t<button class="${prefix}btn ${prefix}btn-sm">></button>`,
                `\t\t<button class="${prefix}btn ${prefix}btn-sm"><</button>`,
                `\t</div>`,
                `\t<div class="${prefix}transfer-panel">`,
                `\t\t<div class="${prefix}transfer-header">Selected <span class="${prefix}badge">0</span></div>`,
                `\t\t<div class="${prefix}transfer-body"></div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Dual list item mover"
        },
        "Skopos Lightbox": {
            "prefix": `${prefix}lightbox`,
            "body": [
                `<div class="${prefix}lightbox" id="myLightbox">`,
                `\t<button class="${prefix}lightbox-close" onclick="this.parentElement.classList.remove('${prefix}lightbox-open')">×</button>`,
                `\t<img src="\${1:image.jpg}" class="${prefix}lightbox-content">`,
                `\t<div class="${prefix}lightbox-caption">\${2:Caption}</div>`,
                `</div>`
            ],
            "description": "Fullscreen media overlay"
        },
        "Skopos Color Swatch": {
            "prefix": `${prefix}swatch`,
            "body": [
                `<div class="${prefix}swatch-group">`,
                `\t<label class="${prefix}swatch-label" style="background-color: #ef4444;">`,
                `\t\t<input type="radio" name="color" value="red" class="${prefix}swatch-input">`,
                `\t</label>`,
                `\t<label class="${prefix}swatch-label" style="background-color: #3b82f6;">`,
                `\t\t<input type="radio" name="color" value="blue" class="${prefix}swatch-input">`,
                `\t</label>`,
                `</div>`
            ],
            "description": "Color selection radios"
        },
        "Skopos Announcement Bar": {
            "prefix": `${prefix}announcement`,
            "body": [
                `<div class="${prefix}announcement">`,
                `\t<span>\${1:Big news! We are launching version 2.0.}</span>`,
                `\t<a href="#">\${2:Learn More} -></a>`,
                `\t<button class="${prefix}announcement-close">×</button>`,
                `</div>`
            ],
            "description": "Top banner alert"
        },
        "Skopos Countdown": {
            "prefix": `${prefix}countdown`,
            "body": [
                `<div class="${prefix}countdown">`,
                `\t<div class="${prefix}countdown-item"><div class="${prefix}countdown-value">02</div><div class="${prefix}countdown-label">Days</div></div>`,
                `\t<div class="${prefix}countdown-sep">:</div>`,
                `\t<div class="${prefix}countdown-item"><div class="${prefix}countdown-value">14</div><div class="${prefix}countdown-label">Hrs</div></div>`,
                `\t<div class="${prefix}countdown-sep">:</div>`,
                `\t<div class="${prefix}countdown-item"><div class="${prefix}countdown-value">45</div><div class="${prefix}countdown-label">Mins</div></div>`,
                `</div>`
            ],
            "description": "Timer display"
        },
        "Skopos Video Cover": {
            "prefix": `${prefix}video-cover`,
            "body": [
                `<div class="${prefix}video-cover ${prefix}ratio ${prefix}ratio-16x9">`,
                `\t<img src="\${1:thumb.jpg}" class="${prefix}video-cover-img">`,
                `\t<div class="${prefix}video-play-btn"></div>`,
                `</div>`
            ],
            "description": "Click-to-play video placeholder"
        },
        "Skopos Feature": {
            "prefix": `${prefix}feature`,
            "body": [
                `<div class="${prefix}feature">`,
                `\t<div class="${prefix}feature-icon">🚀</div>`,
                `\t<h3 class="${prefix}feature-title">\${1:Fast Performance}</h3>`,
                `\t<p class="${prefix}feature-text">\${2:Optimized for speed and efficiency.}</p>`,
                `</div>`
            ],
            "description": "Icon, title and text block"
        },
        "Skopos Banner": {
            "prefix": `${prefix}banner`,
            "body": [
                `<div class="${prefix}banner ${prefix}banner-info">`,
                `\t<div class="${prefix}banner-content">`,
                `\t\t<span class="${prefix}banner-icon">ℹ️</span>`,
                `\t\t<span>\${1:System maintenance scheduled for tonight.}</span>`,
                `\t</div>`,
                `\t<button class="${prefix}btn ${prefix}btn-ghost ${prefix}btn-sm">Dismiss</button>`,
                `</div>`
            ],
            "description": "Full-width alert bar"
        },
        "Skopos Command Button": {
            "prefix": `${prefix}command-btn`,
            "body": [
                `<button class="${prefix}command-btn">`,
                `\t<div class="${prefix}command-icon">✨</div>`,
                `\t<div class="${prefix}command-info">`,
                `\t\t<span class="${prefix}command-title">\${1:Create New}</span>`,
                `\t\t<span class="${prefix}command-desc">\${2:Start a fresh project from scratch.}</span>`,
                `\t</div>`,
                `</button>`
            ],
            "description": "Rich action button"
        },
        "Skopos Rating Display": {
            "prefix": `${prefix}rating-display`,
            "body": [
                `<div class="${prefix}rating-display" style="--v-score: \${1:80}%">`,
                `\t<div class="${prefix}rating-stars">★★★★★</div>`,
                `\t<span class="${prefix}rating-value">\${2:4.0}</span>`,
                `</div>`
            ],
            "description": "Static star rating"
        },
        "Skopos Audio Player": {
            "prefix": `${prefix}audio`,
            "body": [
                `<div class="${prefix}audio-player">`,
                `\t<button class="${prefix}audio-btn">▶</button>`,
                `\t<div class="${prefix}audio-track">`,
                `\t\t<div class="${prefix}flex ${prefix}justify-between ${prefix}items-center">`,
                `\t\t\t<span class="${prefix}audio-title">\${1:Episode Title}</span>`,
                `\t\t\t<span class="${prefix}audio-time">\${2:03:45}</span>`,
                `\t\t</div>`,
                `\t\t<div class="${prefix}audio-progress-container">`,
                `\t\t\t<div class="${prefix}audio-progress-bar" style="width: 25%"></div>`,
                `\t\t</div>`,
                `\t</div>`,
                `</div>`
            ],
            "description": "Audio player wrapper"
        },
        "Skopos Status Indicator": {
            "prefix": `${prefix}status-indicator`,
            "body": [
                `<div class="${prefix}status-indicator" style="--v-progress: \${1:75}">`,
                `\t<svg class="${prefix}status-svg" viewBox="0 0 36 36">`,
                `\t\t<path class="${prefix}status-track" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />`,
                `\t\t<path class="${prefix}status-fill" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />`,
                `\t</svg>`,
                `\t<span class="${prefix}status-content">\${2:3/4}</span>`,
                `</div>`
            ],
            "description": "Circular progress indicator"
        },
        "Skopos Plan Toggle": {
            "prefix": `${prefix}plan-toggle`,
            "body": [
                `<div class="${prefix}plan-toggle">`,
                `\t<span class="${prefix}plan-label">Monthly</span>`,
                `\t<label class="${prefix}switch">`,
                `\t\t<input type="checkbox" class="${prefix}switch-input">`,
                `\t\t<span class="${prefix}switch-track"><span class="${prefix}switch-thumb"></span></span>`,
                `\t</label>`,
                `\t<span class="${prefix}plan-label ${prefix}plan-label-active">Yearly</span>`,
                `\t<div class="${prefix}plan-badge">Save 20%</div>`,
                `</div>`
            ],
            "description": "Billing period toggle"
        },
        "Skopos Animated Counter": {
            "prefix": `${prefix}counter`,
            "body": [
                `<div class="${prefix}counter" data-value="\${1:100}" style="--v-num: 0"></div>`
            ],
            "description": "Animating number display"
        },
        "Skopos Sidebar": {
            "prefix": `${prefix}sidebar`,
            "body": [
                `<aside class="${prefix}sidebar">`,
                `\t<div class="${prefix}sidebar-header">`,
                `\t\t<a href="#" class="${prefix}sidebar-brand">`,
                `\t\t\t<span class="${prefix}sidebar-icon">⚡</span>`,
                `\t\t\t<span>Brand</span>`,
                `\t\t</a>`,
                `\t</div>`,
                `\t<nav class="${prefix}sidebar-content">`,
                `\t\t<a href="#" class="${prefix}sidebar-link ${prefix}sidebar-link-active">`,
                `\t\t\t<span class="${prefix}sidebar-icon">🏠</span>`,
                `\t\t\t<span>Dashboard</span>`,
                `\t\t</a>`,
                `\t\t<a href="#" class="${prefix}sidebar-link">`,
                `\t\t\t<span class="${prefix}sidebar-icon">⚙️</span>`,
                `\t\t\t<span>Settings</span>`,
                `\t\t</a>`,
                `\t</nav>`,
                `\t<div class="${prefix}sidebar-footer">`,
                `\t\t<div class="${prefix}avatar ${prefix}avatar-sm">U</div>`,
                `\t\t<div class="${prefix}text-sm">User Profile</div>`,
                `\t</div>`,
                `</aside>`
            ],
            "description": "Collapsible side navigation"
        }
    };

    // 4. Garantir que a pasta .vscode existe
    if (!fs.existsSync(vscodeDir)) {
        fs.mkdirSync(vscodeDir, { recursive: true });
    }

    // 5. Escrever Arquivo
    fs.writeFileSync(snippetsPath, JSON.stringify(snippets, null, '\t'));
    console.log(`✅ Snippets generated at: .vscode/skopos.code-snippets`);

}).catch(err => {
    console.error('❌ Error loading config or generating snippets:', err);
    process.exit(1);
});

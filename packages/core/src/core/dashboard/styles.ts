/**
 * Dashboard CSS Styles
 * Contains all the CSS styles for the visual dashboard interface
 */
export function getDashboardStyles(): string {
    return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 2rem;
        }
        .container {
            max-width: 1600px;
            margin: 0 auto;
        }
        header {
            text-align: center;
            color: white;
            margin-bottom: 2rem;
        }
        h1 {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
        }
        .subtitle {
            font-size: 1.1rem;
            opacity: 0.9;
        }
        .sub-muted {
            font-size: 0.9rem;
            opacity: 0.5;
            color: #f5f7fa;
        }
        .dashboard {
            display: grid;
            grid-template-columns: 400px 1fr;
            gap: 1.5rem;
        }
        .card {
            background: white;
            border-radius: 1rem;
            padding: 1.5rem;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            max-height: calc(100vh - 200px);
            overflow-y: auto;
        }
        .card h2 {
            font-size: 1.3rem;
            margin-bottom: 1rem;
            color: #333;
            border-bottom: 2px solid #667eea;
            padding-bottom: 0.5rem;
            position: sticky;
            top: -1.5rem;
            background: white;
            z-index: 10;
        }
        .section {
            margin-bottom: 1.5rem;
        }
        .section h3 {
            font-size: 1rem;
            color: #555;
            margin-bottom: 0.8rem;
        }
        .form-group {
            margin-bottom: 1rem;
        }
        label {
            display: block;
            margin-bottom: 0.4rem;
            color: #666;
            font-weight: 500;
            font-size: 0.9rem;
        }
        input[type="text"],
        input[type="color"],
        select {
            width: 100%;
            padding: 0.6rem;
            border: 2px solid #e0e0e0;
            border-radius: 0.4rem;
            font-size: 0.9rem;
            transition: border-color 0.2s;
        }
        input[type="text"]:focus,
        select:focus {
            outline: none;
            border-color: #667eea;
        }
        input[type="color"] {
            height: 45px;
            cursor: pointer;
        }
        .color-input-group {
            display: grid;
            grid-template-columns: 60px 1fr 30px;
            gap: 0.5rem;
            align-items: center;
        }
        .seed-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            margin-bottom: 0.8rem;
        }
        .seed-item input[type="text"]:first-child {
            flex: 0 0 100px;
        }
        .seed-item input[type="text"]:nth-child(2) {
            flex: 1;
        }
        button {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 0.8rem 1.5rem;
            border-radius: 0.4rem;
            font-size: 0.9rem;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        button:hover {
            transform: translateY(-1px);
            box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
        }
        button.small {
            padding: 0.4rem 0.8rem;
            font-size: 0.85rem;
        }
        button.add {
            background: #10b981;
            width: 100%;
            margin-top: 0.5rem;
        }
        button.remove {
            background: #ef4444;
            padding: 0.3rem 0.6rem;
            font-size: 0.8rem;
        }
        .preview {
            background: #f9fafb;
            padding: 1.5rem;
            border-radius: 0.5rem;
            min-height: 640px;
        }
        .preview-frame {
            width: 100%;
            min-height: 520px;
            height: calc(100vh - 320px);
            border: 0;
            border-radius: 0.5rem;
            background: #ffffff;
            box-shadow: inset 0 0 0 1px #e5e7eb;
        }
        .preview h3 {
            margin-bottom: 1rem;
            color: #333;
        }
        .component-preview {
            background: white;
            padding: 2rem;
            border-radius: 0.5rem;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }
        .variant-buttons {
            display: flex;
            gap: 0.5rem;
            margin-bottom: 1rem;
            flex-wrap: wrap;
        }
        .variant-btn {
            padding: 0.5rem 1rem;
            background: white;
            border: 2px solid #e0e0e0;
            color: #666;
            font-size: 0.85rem;
        }
        .variant-btn.active {
            background: #667eea;
            border-color: #667eea;
            color: white;
        }
        .component-samples {
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }
        .sample-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0.75rem 1.5rem;
            font-weight: 600;
            border-radius: 0.5rem;
            cursor: pointer;
            border: 1px solid transparent;
            text-decoration: none;
            font-size: 1rem;
            transition: all 0.2s ease;
        }
        .sample-btn:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        }
        .status {
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            background: white;
            padding: 1.2rem 2rem;
            border-radius: 0.75rem;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            transform: translateY(150%);
            transition: transform 0.3s;
        }
        .status.show {
            transform: translateY(0);
        }
        .status strong {
            color: #10b981;
            font-size: 1.1rem;
        }
        .info-box {
            background: linear-gradient(135deg, #e0e7ff 0%, #f3e7ff 100%);
            padding: 0.9rem 1rem;
            border-radius: 0.5rem;
            margin-bottom: 1.2rem;
            font-size: 0.85rem;
            color: #4338ca;
            border-left: 3px solid #667eea;
        }
        .alert {
            padding: 0.8rem 1rem;
            border-radius: 0.4rem;
            margin-bottom: 1rem;
            font-size: 0.9rem;
        }
        .alert-warning {
            background: #fef3c7;
            color: #92400e;
            border-left: 3px solid #f59e0b;
        }
        .alert-info {
            background: #dbeafe;
            color: #1e40af;
            border-left: 3px solid #3b82f6;
        }
    `;
}

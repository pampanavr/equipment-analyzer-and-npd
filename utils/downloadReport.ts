import type { ReportData, GroundingSource } from '../types';
import { simpleMarkdownToString } from './markdown';

const formatCurrencyForHtml = (amount: number): string => {
    if (amount >= 10000000) { // 1 Crore
        return `₹${(amount / 10000000).toFixed(2)} Cr.`;
    }
    if (amount >= 100000) { // 1 Lakh
        return `₹${(amount / 100000).toFixed(2)} Lakhs`;
    }
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

function generateHtmlForReport(report: ReportData, sources: GroundingSource[] | null, title: string): string {
    const css = `
<style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 2rem auto; padding: 0 1rem; background-color: #fdfdfd; }
    h1, h2, h3, h4 { color: #2c5282; margin-top: 2.5em; }
    h1 { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 0.5em; margin-top: 0; }
    h2 { border-bottom: 1px solid #e2e8f0; padding-bottom: 0.3em; }
    table { width: 100%; border-collapse: collapse; margin-top: 1em; }
    th, td { border: 1px solid #cbd5e0; padding: 0.75rem; text-align: left; vertical-align: top; }
    th { background-color: #f1f5f9; font-weight: 600; }
    pre { background-color: #1e293b; color: #e2e8f0; padding: 1em; border-radius: 0.5rem; overflow-x: auto; font-family: "Courier New", Courier, monospace; white-space: pre-wrap; word-wrap: break-word; }
    .component, .standard { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1.5rem; margin-bottom: 1rem; }
    .svg-container { background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-top: 1em; display: flex; justify-content: center; align-items: center; }
    .svg-container svg { max-width: 100%; height: auto; }
    .footer { text-align: center; margin-top: 4rem; padding-top: 1.5rem; border-top: 1px solid #e2e8f0; font-size: 0.875rem; color: #64748b; }
    a { color: #3b82f6; text-decoration: none; }
    a:hover { text-decoration: underline; }
    ul { padding-left: 20px; }
    li { margin-bottom: 0.5rem; }
    dl { display: grid; grid-template-columns: max-content 1fr; gap: 0.5rem 2rem; align-items: baseline; }
    dl dt { grid-column: 1; font-weight: bold; color: #2c5282;}
    dl dd { grid-column: 2; margin: 0;}
    p.whitespace-pre-wrap { white-space: pre-wrap; }
</style>
`;
    
    const sanitize = (text: string | number | undefined | null) => {
        if (text === null || text === undefined) return '';
        return simpleMarkdownToString(String(text));
    };

    let body = `<h1>Technical Report: ${sanitize(title)}</h1>`;
    
    // Description
    body += `
        <section id="description">
            <h2>Description</h2>
            <h3>Overview</h3>
            <p>${sanitize(report.description.overview)}</p>
            <h3>Purpose & Applications</h3>
            <p>${sanitize(report.description.purpose)}</p>
            <h3>Working Principle</h3>
            <p>${sanitize(report.description.workingPrinciple)}</p>
            <h3>Key Specifications</h3>
            <p class="whitespace-pre-wrap">${sanitize(report.description.specifications)}</p>
        </section>
    `;

    // CAD Diagram
    body += `
        <section id="cadDiagram">
            <h2>CAD Diagram</h2>
            <div class="svg-container">
                ${report.cadDiagram.svg}
            </div>
            <h3>Export Notes</h3>
            <p><em>${sanitize(report.cadDiagram.exportNotes)}</em></p>
        </section>
    `;

    // Key Components
    body += `<section id="keyComponents"><h2>Key Components</h2>`;
    report.keyComponents.forEach(comp => {
        body += `
            <div class="component">
                <h4>${sanitize(comp.name)}</h4>
                <p><strong>Function:</strong> ${sanitize(comp.function)}</p>
                <p><strong>Typical Specs:</strong> ${sanitize(comp.specs)}</p>
                <p><strong>Common Failure Modes:</strong> ${sanitize(comp.failureModes)}</p>
                <p><strong>Maintenance Tips:</strong> ${sanitize(comp.maintenance)}</p>
                <p><strong>Possible Improvements:</strong> ${sanitize(comp.improvements)}</p>
            </div>
        `;
    });
    body += `</section>`;

    // Bill of Quantities
    const boqItems = report.billOfQuantities.filter(item =>
        !item.name.toLowerCase().includes('total')
    );
    const totalCost = boqItems.reduce((sum, item) => sum + item.totalCost, 0);
    body += `
        <section id="boq">
            <h2>Bill of Quantities</h2>
            <table>
                <thead>
                    <tr>
                        <th>Sr. No.</th>
                        <th>Component/Part Name</th>
                        <th>Specification</th>
                        <th>Qty</th>
                        <th>Unit Cost (INR)</th>
                        <th>Total Cost (INR)</th>
                    </tr>
                </thead>
                <tbody>
                    ${boqItems.map(item => `
                        <tr>
                            <td>${item.srNo}</td>
                            <td>${sanitize(item.name)}</td>
                            <td>${sanitize(item.specification)}</td>
                            <td style="text-align: right;">${item.quantity}</td>
                            <td style="text-align: right;">₹${item.unitCost.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td style="text-align: right;">₹${item.totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr>
                        <th colspan="5" style="text-align: right; font-size: 1.1em;">Grand Total</th>
                        <th style="text-align: right; font-size: 1.1em;">${formatCurrencyForHtml(totalCost)}</th>
                    </tr>
                </tfoot>
            </table>
        </section>
    `;

    // Abbreviations
    body += `<section id="abbreviations"><h2>Abbreviations</h2><dl>`;
    report.abbreviations.forEach(abbr => {
        body += `<dt>${sanitize(abbr.term)}</dt><dd>${sanitize(abbr.definition)}</dd>`;
    });
    body += `</dl></section>`;

    // Maintenance Guide
    body += `
        <section id="maintenance">
            <h2>Maintenance Guide</h2>
            <h3>Routine Maintenance Schedule</h3>
            <p class="whitespace-pre-wrap">${sanitize(report.maintenanceGuide.schedule)}</p>
            <h3>Troubleshooting Guide</h3>
            <table>
                <thead>
                    <tr>
                        <th>Problem</th>
                        <th>Possible Cause</th>
                        <th>Remedy</th>
                    </tr>
                </thead>
                <tbody>
                    ${report.maintenanceGuide.troubleshooting.map(item => `
                        <tr>
                            <td>${sanitize(item.problem)}</td>
                            <td>${sanitize(item.cause)}</td>
                            <td>${sanitize(item.remedy)}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <h3>Improvement Ideas</h3>
            <p class="whitespace-pre-wrap">${sanitize(report.maintenanceGuide.improvements)}</p>
        </section>
    `;

    // Safety Standards
    if (report.safetyStandards && report.safetyStandards.length > 0) {
        body += `<section id="safety"><h2>Applicable Safety Standards</h2>`;
        report.safetyStandards.forEach(standard => {
            body += `
                <div class="standard">
                    <h4>${sanitize(standard.name)}</h4>
                    <p>${sanitize(standard.description)}</p>
                </div>
            `;
        });
        body += `</section>`;
    }

    // Sources
    if (sources && sources.length > 0) {
        body += `
            <section id="sources">
                <h2>Sources</h2>
                <ul>
                    ${sources.map(source => `
                        <li><a href="${source.web.uri}" target="_blank" rel="noopener noreferrer">${sanitize(source.web.title || source.web.uri)}</a></li>
                    `).join('')}
                </ul>
            </section>
        `;
    }

    // Footer
    body += `
        <div class="footer">
            Generated by Pampana V Rao<br>
            email: pampana@duck.com<br>
            WhatsApp: +91 9010076667
        </div>
    `;

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Technical Report: ${sanitize(title)}</title>
    ${css}
</head>
<body>
    ${body}
</body>
</html>
    `;
}

export function downloadReportAsHtml(report: ReportData, sources: GroundingSource[] | null, title: string) {
  const htmlContent = generateHtmlForReport(report, sources, title);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  const sanitizedTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  a.href = url;
  a.download = `technical-report_${sanitizedTitle}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
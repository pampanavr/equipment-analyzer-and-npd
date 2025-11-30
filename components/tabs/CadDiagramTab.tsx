import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { ReportData } from '../../types';

/**
 * A simple SVG to DXF converter.
 * Supports: <line>, <rect>, <circle>, <path> (with M, L, m, l, Z, z commands).
 * Ignores: styles, colors, transforms, arcs in paths, text, etc.
 * This is a simplified implementation for demonstration purposes.
 */
class DxfWriter {
    private content: string = '';

    constructor() {
        this.header();
        this.tables();
    }

    private writePair(code: number, value: string | number) {
        this.content += `${code}\n${value}\n`;
    }

    private header() {
        this.writePair(0, 'SECTION');
        this.writePair(2, 'HEADER');
        this.writePair(0, 'ENDSEC');
    }

    private tables() {
        this.writePair(0, 'SECTION');
        this.writePair(2, 'TABLES');
        this.writePair(0, 'TABLE');
        this.writePair(2, 'LAYER');
        this.writePair(70, 1);
        this.writePair(0, 'LAYER');
        this.writePair(2, '0');
        this.writePair(70, 0);
        this.writePair(62, 7);
        this.writePair(6, 'CONTINUOUS');
        this.writePair(0, 'ENDTAB');
        this.writePair(0, 'ENDSEC');
    }
    
    public startEntities() {
        this.writePair(0, 'SECTION');
        this.writePair(2, 'ENTITIES');
    }
    
    public endEntities() {
        this.writePair(0, 'ENDSEC');
    }

    public addLine(x1: number, y1: number, x2: number, y2: number) {
        this.writePair(0, 'LINE');
        this.writePair(8, '0');
        this.writePair(10, x1);
        this.writePair(20, y1);
        this.writePair(30, 0);
        this.writePair(11, x2);
        this.writePair(21, y2);
        this.writePair(31, 0);
    }
    
    public addCircle(cx: number, cy: number, r: number) {
        this.writePair(0, 'CIRCLE');
        this.writePair(8, '0');
        this.writePair(10, cx);
        this.writePair(20, cy);
        this.writePair(30, 0);
        this.writePair(40, r);
    }

    public addPolyline(points: {x: number, y: number}[], closed: boolean) {
        this.writePair(0, 'POLYLINE');
        this.writePair(8, '0');
        this.writePair(66, 1);
        this.writePair(70, closed ? 1 : 0);

        points.forEach(p => {
            this.writePair(0, 'VERTEX');
            this.writePair(8, '0');
            this.writePair(10, p.x);
            this.writePair(20, p.y);
            this.writePair(30, 0);
        });

        this.writePair(0, 'SEQEND');
    }

    public finish(): string {
        this.writePair(0, 'EOF');
        return this.content;
    }
}

function convertSvgToDxf(svgString: string): string {
    const writer = new DxfWriter();
    writer.startEntities();

    const parser = new DOMParser();
    const svgDoc = parser.parseFromString(svgString, "image/svg+xml");
    const svgElement = svgDoc.documentElement;

    const viewBox = svgElement.getAttribute('viewBox');
    let height = 1000;
    if (viewBox) {
        const parts = viewBox.split(' ').map(parseFloat);
        height = parts.length === 4 ? parts[3] : 1000;
    } else if (svgElement.getAttribute('height')) {
        height = parseFloat(svgElement.getAttribute('height')!);
    }
    const flipY = (y: number) => height - y;

    svgElement.querySelectorAll('line').forEach(line => {
        const x1 = parseFloat(line.getAttribute('x1') || '0');
        const y1 = parseFloat(line.getAttribute('y1') || '0');
        const x2 = parseFloat(line.getAttribute('x2') || '0');
        const y2 = parseFloat(line.getAttribute('y2') || '0');
        writer.addLine(x1, flipY(y1), x2, flipY(y2));
    });

    svgElement.querySelectorAll('rect').forEach(rect => {
        const x = parseFloat(rect.getAttribute('x') || '0');
        const y = parseFloat(rect.getAttribute('y') || '0');
        const w = parseFloat(rect.getAttribute('width') || '0');
        const h = parseFloat(rect.getAttribute('height') || '0');
        const points = [
            { x: x, y: flipY(y) },
            { x: x + w, y: flipY(y) },
            { x: x + w, y: flipY(y + h) },
            { x: x, y: flipY(y + h) },
        ];
        writer.addPolyline(points, true);
    });

    svgElement.querySelectorAll('circle').forEach(circle => {
        const cx = parseFloat(circle.getAttribute('cx') || '0');
        const cy = parseFloat(circle.getAttribute('cy') || '0');
        const r = parseFloat(circle.getAttribute('r') || '0');
        writer.addCircle(cx, flipY(cy), r);
    });

    svgElement.querySelectorAll('path').forEach(path => {
        const d = path.getAttribute('d') || '';
        const commands = d.match(/[a-zA-Z][^a-zA-Z]*/g) || [];
        let currentPoints: {x: number, y: number}[] = [];
        let closed = false;

        const flushPolyline = () => {
            if (currentPoints.length > 0) {
                writer.addPolyline(currentPoints, closed);
            }
            currentPoints = [];
            closed = false;
        };

        // FIX: Add explicit type annotation for commandStr to fix incorrect type inference of 'never'.
        commands.forEach((commandStr: string) => {
            const command = commandStr[0];
            const args = commandStr.slice(1).trim().split(/[\s,]+/).map(s => parseFloat(s)).filter(n => !isNaN(n));
            
            if (command.toUpperCase() === 'M' && currentPoints.length > 0) {
                flushPolyline();
            }

            let lastPoint = currentPoints.length > 0 ? currentPoints[currentPoints.length - 1] : { x: 0, y: height };

            for (let i = 0; i < args.length; i += 2) {
                let x = args[i];
                let y = args[i+1];
                
                if (command === 'M' || command === 'L') {
                    currentPoints.push({ x: x, y: flipY(y) });
                } else if (command === 'm' || command === 'l') {
                    const newPoint = { x: lastPoint.x + x, y: lastPoint.y - y };
                    currentPoints.push(newPoint);
                    lastPoint = newPoint;
                }
            }

            if (command.toUpperCase() === 'Z') {
                closed = true;
                flushPolyline();
            }
        });

        flushPolyline();
    });

    writer.endEntities();
    return writer.finish();
}


interface CadDiagramTabProps {
  content: ReportData['cadDiagram'];
  onRegenerate: () => void;
  isRegenerating: boolean;
}

interface ViewBox {
    x: number;
    y: number;
    width: number;
    height: number;
}

export const CadDiagramTab: React.FC<CadDiagramTabProps> = ({ content, onRegenerate, isRegenerating }) => {
    const [viewBox, setViewBox] = useState<ViewBox>({ x: 0, y: 0, width: 100, height: 100 });
    const [initialViewBox, setInitialViewBox] = useState<ViewBox>({ x: 0, y: 0, width: 100, height: 100 });
    const [isPanning, setIsPanning] = useState(false);
    const [panStartPoint, setPanStartPoint] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!content.svg) return;
        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(content.svg, "image/svg+xml");
        const svgElement = svgDoc.querySelector('svg');
        const vbAttribute = svgElement?.getAttribute('viewBox');
        if (vbAttribute) {
            const [x, y, width, height] = vbAttribute.split(' ').map(Number);
            const vb = { x, y, width, height };
            setViewBox(vb);
            setInitialViewBox(vb);
        }
    }, [content.svg]);

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        setIsPanning(true);
        setPanStartPoint({ x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!isPanning || !containerRef.current) return;
        e.preventDefault();
        const scaleX = viewBox.width / containerRef.current.clientWidth;
        const scaleY = viewBox.height / containerRef.current.clientHeight;
        const dx = (e.clientX - panStartPoint.x) * scaleX;
        const dy = (e.clientY - panStartPoint.y) * scaleY;
        setViewBox(prev => ({ ...prev, x: prev.x - dx, y: prev.y - dy }));
        setPanStartPoint({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUpOrLeave = () => {
        setIsPanning(false);
    };

    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;
        e.preventDefault();
        const scaleFactor = 1.1;
        const { clientWidth, clientHeight, offsetLeft, offsetTop } = containerRef.current;
        const mouseX = e.clientX - offsetLeft;
        const mouseY = e.clientY - offsetTop;

        const svgX = viewBox.x + (mouseX / clientWidth) * viewBox.width;
        const svgY = viewBox.y + (mouseY / clientHeight) * viewBox.height;

        const newWidth = e.deltaY < 0 ? viewBox.width / scaleFactor : viewBox.width * scaleFactor;
        const newHeight = e.deltaY < 0 ? viewBox.height / scaleFactor : viewBox.height * scaleFactor;

        const newX = svgX - (mouseX / clientWidth) * newWidth;
        const newY = svgY - (mouseY / clientHeight) * newHeight;

        setViewBox({ x: newX, y: newY, width: newWidth, height: newHeight });
    };

    const handleZoomAll = () => setViewBox(initialViewBox);

    const getInteractiveSvg = useCallback(() => {
        if (!content.svg) return '';
        
        let sanitizedSvg = content.svg;
        // FIX: Sanitize SVG for a common LLM error where the 'cy' attribute is missing a value,
        // which causes an XML parsing error in the browser.
        // Case 1: `... cy >` or `... cy ...` (cy without an equals sign)
        sanitizedSvg = sanitizedSvg.replace(/(\s)cy(\s|>)/g, '$1cy="0"$2');
        // Case 2: `... cy= >` or `... cy= ...` (cy with an equals sign but no value)
        sanitizedSvg = sanitizedSvg.replace(/(\s)cy\s*=\s*(>|\s)/g, '$1cy="0"$2');

        const parser = new DOMParser();
        const svgDoc = parser.parseFromString(sanitizedSvg, "image/svg+xml");

        const parserError = svgDoc.querySelector('parsererror');
        if (parserError) {
            console.error("SVG Parsing Error:", parserError.textContent);
            // Display a user-friendly error message if parsing still fails after sanitization.
            const errorMessage = parserError.textContent ? parserError.textContent.replace(/Below is a rendering of the page up to the first error\./, '').trim() : 'The generated SVG is invalid.';
            return `<div class="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg" role="alert">
                <strong class="font-bold">SVG Rendering Error</strong>
                <div class="mt-2 bg-red-50 p-2 rounded font-mono text-xs whitespace-pre-wrap">${errorMessage}</div>
            </div>`;
        }
        
        const svgElement = svgDoc.querySelector('svg');
        if (svgElement) {
            svgElement.setAttribute('viewBox', `${viewBox.x} ${viewBox.y} ${viewBox.width} ${viewBox.height}`);
            svgElement.setAttribute('width', '100%');
            svgElement.setAttribute('height', '100%');
            svgElement.style.cursor = isPanning ? 'grabbing' : 'grab';
            svgElement.style.userSelect = 'none';
        }
        return new XMLSerializer().serializeToString(svgDoc.documentElement);
    }, [content.svg, viewBox, isPanning]);

    const handleSvgDownload = () => {
        const blob = new Blob([content.svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'schematic.svg';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleDxfDownload = () => {
        try {
            const dxfContent = convertSvgToDxf(content.svg);
            const blob = new Blob([dxfContent], { type: 'application/dxf;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'schematic.dxf';
            a.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Failed to generate DXF:", error);
            alert("Sorry, there was an error converting the diagram to DXF format.");
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center border-b-2 border-gray-200 pb-2 mb-4">
                <h3 className="text-xl font-semibold text-blue-600">Schematic / Diagram</h3>
                <div className="flex items-center gap-2">
                    <button onClick={handleSvgDownload} className="bg-gray-200 text-gray-700 font-bold rounded-md px-4 py-1 text-xs hover:bg-gray-300 transition" title="Download as SVG">SVG</button>
                    <button onClick={handleDxfDownload} className="bg-gray-600 text-white font-bold rounded-md px-4 py-1 text-xs hover:bg-gray-700 transition" title="Download as DXF">DWG</button>
                    <button onClick={onRegenerate} disabled={isRegenerating} className="bg-blue-600 text-white font-bold rounded-md px-4 py-1 text-xs hover:bg-blue-700 transition flex items-center gap-1.5 disabled:bg-blue-400 disabled:cursor-wait" title="Regenerate Diagram">
                        {isRegenerating ? (
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 2v6h6M21.5 22v-6h-6M22 11.5A10 10 0 0 0 3.2 7.2M2 12.5a10 10 0 0 0 18.8 4.2"></path></svg>
                        )}
                        Regenerate
                    </button>
                </div>
            </div>
            <div className="relative">
                <div
                    ref={containerRef}
                    className="bg-gray-50 rounded-md border border-gray-200 overflow-hidden flex justify-center items-center select-none"
                    style={{ height: '500px' }}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUpOrLeave}
                    onMouseLeave={handleMouseUpOrLeave}
                    onWheel={handleWheel}
                    dangerouslySetInnerHTML={{ __html: getInteractiveSvg() }}
                />
                <div className="absolute top-2 right-2 flex flex-col gap-1 bg-white/80 backdrop-blur-sm p-1.5 rounded-md shadow-lg border border-gray-200">
                    <button
                        onClick={handleZoomAll}
                        className="p-1.5 text-gray-600 hover:bg-gray-200 hover:text-blue-600 rounded-md transition-colors"
                        aria-label="Fit diagram to view"
                        title="Fit to View"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M3 3l7 7M21 21l-7-7"></path></svg>
                    </button>
                </div>
            </div>
            <h3 className="text-xl font-semibold text-blue-600 border-b-2 border-gray-200 pb-2 mt-6 mb-3">Export Notes</h3>
            <p className="text-gray-500 italic">{content.exportNotes}</p>
        </div>
    );
};

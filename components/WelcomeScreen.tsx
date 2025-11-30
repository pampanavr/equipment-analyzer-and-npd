import React from 'react';

export const WelcomeScreen: React.FC = () => {
    return (
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <h2 className="text-3xl font-bold text-blue-600 mb-4">Welcome to the Equipment Analyzer and NPD</h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Enter the name of any technical equipment, from a simple electronic component to a complex industrial machine, to generate a comprehensive, multi-part technical report.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">Examples:</h3>
                    <ul className="list-disc list-inside text-gray-500 space-y-1">
                        <li>Variable Frequency Drive (VFD)</li>
                        <li>PLC-based conveyor system</li>
                        <li>Solar Inverter</li>
                    </ul>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">Reports Include:</h3>
                    <ul className="list-disc list-inside text-gray-500 space-y-1">
                        <li>Detailed Descriptions</li>
                        <li>CAD-style Diagrams</li>
                        <li>Bill of Quantities (BoQ)</li>
                    </ul>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-semibold text-gray-800 mb-2">And...</h3>
                    <ul className="list-disc list-inside text-gray-500 space-y-1">
                        <li>Key Components Analysis</li>
                        <li>Maintenance Guides</li>
                        <li>Technical Abbreviations</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};
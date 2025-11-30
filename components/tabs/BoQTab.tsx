import React from 'react';
import type { ReportData } from '../../types';

interface BoQTabProps {
  content: ReportData['billOfQuantities'];
}

const formatCurrency = (amount: number): string => {
    if (amount >= 10000000) { // 1 Crore
        return `₹${(amount / 10000000).toFixed(2)} Cr.`;
    }
    if (amount >= 100000) { // 1 Lakh
        return `₹${(amount / 100000).toFixed(2)} Lakhs`;
    }
    // For smaller amounts, use standard currency formatting with commas.
    return `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};


export const BoQTab: React.FC<BoQTabProps> = ({ content }) => {
  // Filter out any summary rows that the AI might add, like a "Total Cost" item.
  const filteredContent = content.filter(item => 
    !item.name.toLowerCase().includes('total')
  );

  const totalCost = filteredContent.reduce((sum, item) => sum + item.totalCost, 0);

  return (
    <div className="overflow-x-auto">
        <h3 className="text-xl font-semibold text-blue-600 pb-2 mb-4">Bill of Quantities (BoQ)</h3>
        <table className="w-full min-w-[600px] text-sm text-left text-gray-700">
            <thead className="text-xs text-gray-600 uppercase bg-gray-50">
                <tr>
                    <th scope="col" className="px-4 py-3">Sr. No.</th>
                    <th scope="col" className="px-4 py-3">Component/Part Name</th>
                    <th scope="col" className="px-4 py-3">Specification</th>
                    <th scope="col" className="px-4 py-3 text-right">Qty</th>
                    <th scope="col" className="px-4 py-3 text-right">Unit Cost (₹)</th>
                    <th scope="col" className="px-4 py-3 text-right">Total Cost (₹)</th>
                </tr>
            </thead>
            <tbody>
                {filteredContent.map((item) => (
                    <tr key={item.srNo} className="bg-white border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-4 py-3">{item.srNo}</td>
                        <th scope="row" className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{item.name}</th>
                        <td className="px-4 py-3">{item.specification}</td>
                        <td className="px-4 py-3 text-right">{item.quantity}</td>
                        <td className="px-4 py-3 text-right">₹{item.unitCost.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td className="px-4 py-3 text-right">₹{item.totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    </tr>
                ))}
            </tbody>
            <tfoot>
                <tr className="font-semibold text-gray-900 bg-gray-50">
                    <th colSpan={5} scope="row" className="px-4 py-3 text-right text-base">Grand Total</th>
                    <td className="px-4 py-3 text-right text-base">{formatCurrency(totalCost)}</td>
                </tr>
            </tfoot>
        </table>
    </div>
  );
};
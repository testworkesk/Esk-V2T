import React, { useState } from 'react';
import { PrintIcon, LoaderIcon } from './icons';
import { jsPDF } from 'jspdf';
import { FormData } from '../types';
import { SCHOOL_APPLICATION_TEMPLATE } from '../constants';

interface PrintButtonProps {
    disabled: boolean;
    formData: FormData;
}

const PrintButton: React.FC<PrintButtonProps> = ({ disabled, formData }) => {
    const [isGenerating, setIsGenerating] = useState(false);

    const handlePrint = () => {
        setIsGenerating(true);
        try {
            const pdf = new jsPDF({
                orientation: 'p',
                unit: 'mm',
                format: 'a4',
            });

            pdf.setFontSize(22);
            pdf.text('School Application Form', pdf.internal.pageSize.getWidth() / 2, 20, { align: 'center' });

            pdf.setFontSize(11);
            pdf.setTextColor(100);
            pdf.text('The information below has been filled from your voice input.', pdf.internal.pageSize.getWidth() / 2, 28, { align: 'center' });

            let yPosition = 45;
            const leftMargin = 20;
            const rightMargin = pdf.internal.pageSize.getWidth() - leftMargin;
            const colWidth = (rightMargin - leftMargin - 10) / 2; // 10mm gap between columns
            const rightColX = leftMargin + colWidth + 10;
            const rowSpacing = 18;
            const valueTopMargin = 5;

            for (let i = 0; i < SCHOOL_APPLICATION_TEMPLATE.length; i++) {
                if (yPosition > 270) {
                    pdf.addPage();
                    yPosition = 20;
                }

                const field1 = SCHOOL_APPLICATION_TEMPLATE[i];
                const isField1FullWidth = ['addressLine1', 'addressLine2'].includes(field1.id);

                if (isField1FullWidth) {
                    const { finalY } = drawField(pdf, field1, leftMargin, yPosition, rightMargin - leftMargin);
                    yPosition = finalY + rowSpacing;
                } else {
                    const field2 = SCHOOL_APPLICATION_TEMPLATE[i + 1];
                    const { finalY: y1 } = drawField(pdf, field1, leftMargin, yPosition, colWidth);
                    const { finalY: y2 } = field2 ? drawField(pdf, field2, rightColX, yPosition, colWidth) : { finalY: y1 };
                    
                    yPosition = Math.max(y1, y2) + rowSpacing;
                    i++; // Increment to skip the next field since we've already processed it
                }
            }

            pdf.save('school-application.pdf');
        } catch (error) {
            console.error("Failed to generate PDF:", error);
        } finally {
            setIsGenerating(false);
        }
    };

    const drawField = (pdf: jsPDF, field: typeof SCHOOL_APPLICATION_TEMPLATE[0], x: number, y: number, width: number) => {
        const valueTopMargin = 5;
        const lineHeight = 5;

        // Draw Label
        pdf.setFontSize(10);
        pdf.setTextColor(100);
        pdf.text(field.label, x, y);

        // Draw Value
        pdf.setFontSize(12);
        pdf.setTextColor(0);
        const value = formData[field.id] || '-';
        const textLines = pdf.splitTextToSize(value, width);
        pdf.text(textLines, x, y + valueTopMargin);
        
        // Draw underline
        const finalY = y + valueTopMargin + (textLines.length * lineHeight);
        pdf.setDrawColor(200);
        pdf.line(x, finalY + 1, x + width, finalY + 1);

        return { finalY };
    }


    return (
        <div className="no-print text-center my-8">
        <button
            onClick={handlePrint}
            disabled={disabled || isGenerating}
            className="
                inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg font-semibold text-white transition-all duration-300 ease-in-out
                bg-cyan-600 hover:bg-cyan-700 shadow-lg shadow-cyan-600/30
                disabled:bg-slate-500 disabled:shadow-none disabled:cursor-not-allowed
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-white
            "
        >
            {isGenerating ? (
                <>
                    <LoaderIcon className="w-5 h-5 animate-spin" />
                    Generating PDF...
                </>
            ) : (
                <>
                    <PrintIcon className="w-5 h-5" />
                    Save as PDF
                </>
            )}
        </button>
        </div>
    );
};

export default PrintButton;
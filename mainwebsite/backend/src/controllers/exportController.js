const { Customer, User, Service, Commission } = require('../models');
const createCsvWriter = require('csv-writer').createObjectCsvStringifier;
const PDFDocument = require('pdfkit');

// Export customers as CSV
const exportCustomersCsv = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      include: [
        { model: User, as: 'employee' },
        { model: Service, as: 'service' },
      ],
    });
    const csvWriter = createCsvWriter({
      header: [
        { id: 'name', title: 'Name' },
        { id: 'email', title: 'Email' },
        { id: 'phone', title: 'Phone' },
        { id: 'service', title: 'Service' },
        { id: 'saleAmount', title: 'Sale Amount' },
        { id: 'status', title: 'Status' },
        { id: 'employee', title: 'Employee' },
        { id: 'createdAt', title: 'Date Added' },
      ],
    });
    const records = customers.map(c => ({
      name: c.name,
      email: c.email,
      phone: c.phone,
      service: c.service?.name,
      saleAmount: c.saleAmount,
      status: c.status,
      employee: c.employee ? `${c.employee.firstName} ${c.employee.lastName}` : '',
      createdAt: c.createdAt,
    }));
    const csv = csvWriter.stringifyRecords(records);
    res.header('Content-Type', 'text/csv');
    res.attachment('customers.csv');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: 'Failed to export CSV' });
  }
};

// Export customers as PDF (simple table)
const exportCustomersPdf = async (req, res) => {
  try {
    const customers = await Customer.findAll({
      include: [
        { model: User, as: 'employee' },
        { model: Service, as: 'service' },
      ],
    });
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=customers.pdf');
    doc.pipe(res);
    doc.fontSize(18).text('Customer List', { align: 'center' });
    doc.moveDown();
    customers.forEach(c => {
      doc.fontSize(12).text(`Name: ${c.name}`);
      doc.text(`Service: ${c.service?.name}`);
      doc.text(`Sale Amount: $${c.saleAmount}`);
      doc.text(`Status: ${c.status}`);
      doc.text(`Employee: ${c.employee ? `${c.employee.firstName} ${c.employee.lastName}` : ''}`);
      doc.text(`Date Added: ${c.createdAt}`);
      doc.moveDown();
    });
    doc.end();
  } catch (error) {
    res.status(500).json({ error: 'Failed to export PDF' });
  }
};

module.exports = { exportCustomersCsv, exportCustomersPdf };

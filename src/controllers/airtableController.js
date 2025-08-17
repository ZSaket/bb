const AirtableService = require('../config/airtable');

const airtableController = {
  // Get user's bases
  getBases: async (req, res) => {
    try {
      const airtable = new AirtableService(req.user.accessToken);
      const bases = await airtable.getBases();
      res.json(bases);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // Get tables from a base
  getTables: async (req, res) => {
    try {
      const { baseId } = req.params;
      const airtable = new AirtableService(req.user.accessToken);
      const tables = await airtable.getBaseTables(baseId);
      
      // Filter tables to only show supported field types
      const filteredTables = tables.map(table => ({
        ...table,
        fields: table.fields.filter(field => 
          ['singleLineText', 'multilineText', 'singleSelect', 'multipleSelect', 'attachment'].includes(field.type)
        ),
      }));
      
      res.json(filteredTables);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // Submit form data to Airtable
  submitToAirtable: async (req, res) => {
    try {
      const { baseId, tableId, fields } = req.body;
      const airtable = new AirtableService(req.user.accessToken);
      
      const record = await airtable.createRecord(baseId, tableId, fields);
      res.json({ success: true, record });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },
};

module.exports = airtableController;
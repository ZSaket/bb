const Form = require('../models/Form');
const AirtableService = require('../config/airtable');

const formController = {
  // Create a new form
  createForm: async (req, res) => {
    try {
      const form = new Form({
        ...req.body,
        createdBy: req.user._id,
      });
      
      await form.save();
      res.status(201).json(form);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // Get all forms for the current user
  getForms: async (req, res) => {
    try {
      const forms = await Form.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
      res.json(forms);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // Get a specific form (public access for form filling)
  getForm: async (req, res) => {
    try {
      const form = await Form.findById(req.params.id).populate('createdBy', 'name');
      
      if (!form || !form.isActive) {
        return res.status(404).json({ message: 'Form not found or inactive' });
      }
      
      res.json(form);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // Update a form
  updateForm: async (req, res) => {
    try {
      const form = await Form.findOneAndUpdate(
        { _id: req.params.id, createdBy: req.user._id },
        req.body,
        { new: true }
      );
      
      if (!form) {
        return res.status(404).json({ message: 'Form not found' });
      }
      
      res.json(form);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // Delete a form
  deleteForm: async (req, res) => {
    try {
      const form = await Form.findOneAndDelete({
        _id: req.params.id,
        createdBy: req.user._id,
      });
      
      if (!form) {
        return res.status(404).json({ message: 'Form not found' });
      }
      
      res.json({ message: 'Form deleted successfully' });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // Submit form response
  submitForm: async (req, res) => {
    try {
      const form = await Form.findById(req.params.id).populate('createdBy');
      
      if (!form || !form.isActive) {
        return res.status(404).json({ message: 'Form not found or inactive' });
      }

      const { responses } = req.body;
      
      // Convert form responses to Airtable fields format
      const airtableFields = {};
      form.fields.forEach(field => {
        if (responses[field.airtableFieldId] !== undefined) {
          airtableFields[field.airtableFieldName] = responses[field.airtableFieldId];
        }
      });

      // Submit to Airtable
      const airtable = new AirtableService(form.createdBy.accessToken);
      const record = await airtable.createRecord(
        form.airtableBaseId,
        form.airtableTableId,
        airtableFields
      );

      res.json({ success: true, record });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },
};

module.exports = formController;
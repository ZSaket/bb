const mongoose = require('mongoose');

const conditionalLogicSchema = new mongoose.Schema({
  dependsOn: String, // Field ID that this condition depends on
  operator: {
    type: String,
    enum: ['equals', 'not_equals', 'contains'],
    default: 'equals',
  },
  value: mongoose.Schema.Types.Mixed, // The value to compare against
});

const formFieldSchema = new mongoose.Schema({
  airtableFieldId: String,
  airtableFieldName: String,
  airtableFieldType: {
    type: String,
    enum: ['singleLineText', 'multilineText', 'singleSelect', 'multipleSelect', 'attachment'],
  },
  questionLabel: String,
  isRequired: {
    type: Boolean,
    default: false,
  },
  conditionalLogic: conditionalLogicSchema,
  order: Number,
});

const formSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  airtableBaseId: {
    type: String,
    required: true,
  },
  airtableTableId: {
    type: String,
    required: true,
  },
  fields: [formFieldSchema],
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Form', formSchema);
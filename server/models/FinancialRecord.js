const mongoose = require('mongoose');

const TYPES = ['income', 'expense'];

const financialRecordSchema = new mongoose.Schema(
  {
    amount:    { type: Number, required: true, min: 0 },
    type:      { type: String, enum: TYPES, required: true },
    category:  { type: String, required: true, trim: true },
    date:      { type: Date, required: true, default: Date.now },
    notes:     { type: String, trim: true, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Automatically filter out soft-deleted records on every find query.
// Pass { includeDeleted: true } in query options if you ever need to see them.
financialRecordSchema.pre(/^find/, function (next) {
  if (!this.getOptions().includeDeleted) {
    this.where({ isDeleted: false });
  }
  next();
});

module.exports = mongoose.model('FinancialRecord', financialRecordSchema);
module.exports.TYPES = TYPES;

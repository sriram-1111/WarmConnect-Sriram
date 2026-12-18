import { useState } from 'react';
import { Modal, Input, Select, Button, Textarea, ErrorState } from './index';
import { useAuth } from '../services/auth/provider';
import { operation, short } from '../utils/workflow';
function Text({ label, name }) {
  return (
    <label>
      {label}
      <Input required pattern=".*\S.*" maxLength={120} name={name} />
    </label>
  );
}
function Options({ label, name, options }) {
  return (
    <label>
      {label}
      <Select required name={name}>
        {options.map((value) => (
          <option key={value} value={value}>
            {value.replace('_', ' ')}
          </option>
        ))}
      </Select>
    </label>
  );
}
function Quantity({ max = 1000000, initial }) {
  return (
    <label>
      Quantity
      <Input
        required
        type="number"
        defaultValue={initial}
        name="quantity"
        min="1"
        step="1"
        max={max}
      />
    </label>
  );
}
function Fields({ action, row, data, suggestion }) {
  const lots = data.inventory?.filter((d) => d.category === row.category);
  const [lot, choose] = useState(
    suggestion?.lot.donationId ?? lots?.[0]?.donationId,
  );
  const donation = action === 'New donation';
  if (donation || action === 'New request' || action === 'Assisted request')
    return (
      <>
        {donation && <Text label="Item name" name="itemName" />}
        <div className="grid grid-cols-2 gap-3">
          <Options
            label="Category"
            name="category"
            options={['BLANKET', 'JACKET', 'SWEATER']}
          />
          <Quantity />
        </div>
        {donation ? (
          <>
            <Options
              label="Condition"
              name="condition"
              options={['GOOD', 'NEW', 'FAIR']}
            />
            <Text label="Collection location" name="collectionLocation" />
          </>
        ) : (
          <>
            <Options
              label="Urgency"
              name="urgency"
              options={['MEDIUM', 'HIGH', 'LOW']}
            />
            <Text label="Delivery location" name="location" />
          </>
        )}
        {action === 'Assisted request' && (
          <>
            <p>
              Use a short reference only. Leave out names, phone numbers and
              government IDs.
            </p>
            <Text name="beneficiaryReference" label="Beneficiary reference" />
            <label>
              <input type="checkbox" required name="beneficiaryConsent" /> The
              beneficiary agreed to this request and sharing the delivery
              location.
            </label>
          </>
        )}
      </>
    );
  if (action === 'Allocate stock') {
    const max = Math.min(
      row.remainingQuantity,
      lots.find((d) => d.donationId === lot)?.availableQuantity ?? 0,
    );
    return (
      <>
        <label>
          Received lot
          <Select
            required
            name="donationId"
            value={lot ?? ''}
            onChange={(e) => choose(e.target.value)}
          >
            {lots.map((d) => (
              <option key={d.donationId} value={d.donationId}>
                {d.itemName} · {short(d.donationId)} · {d.availableQuantity}{' '}
                available
              </option>
            ))}
          </Select>
        </label>
        <p>
          {row.remainingQuantity} requested units still needed. Reserve up to{' '}
          {max}.
        </p>
        <Quantity
          key={lot}
          max={max}
          initial={
            suggestion?.lot.donationId === lot ? suggestion.quantity : undefined
          }
        />
      </>
    );
  }
  if (action === 'Assign volunteer')
    return (
      <label>
        Volunteer
        <Select required name="volunteerId">
          {data.volunteers.map((v) => (
            <option key={v.userId} value={v.userId}>
              {v.name} · {short(v.userId)}
            </option>
          ))}
        </Select>
      </label>
    );
  if (action === 'Reject')
    return (
      <label>
        Rejection reason
        <Textarea name="rejectionReason" maxLength={120} required />
      </label>
    );
  if (action === 'Confirm delivery')
    return (
      <Options
        label="Verified by"
        name="confirmationMethod"
        options={['IN_PERSON', 'PHONE']}
      />
    );
  return (
    <p>
      {
        {
          'Receive donation':
            'Confirm you physically received the entire lot. This adds it to available stock.',
          Approve: 'Approve this request for stock allocation?',
          'Accept task': 'Commit to delivering this allocation?',
          'Start delivery':
            'Confirm you collected these supplies and are on your way.',
          'Report handoff':
            'Confirm the handoff. NGO staff will verify delivery.',
        }[action]
      }
    </p>
  );
}
export default function ActionDialog({
  action,
  row = {},
  data,
  close,
  done,
  suggestion,
}) {
  const { api } = useAuth();
  const [error, set] = useState(''),
    [busy, lock] = useState(false),
    [id] = useState(() => crypto.randomUUID());
  const unavailable =
    action === 'Allocate stock' &&
    !data.inventory.some((d) => d.category === row.category)
      ? 'Receive a matching donation first.'
      : action === 'Assign volunteer' && !data.volunteers.length
        ? 'No active volunteers. Contact the account administrator.'
        : '';
  async function save(e) {
    e.preventDefault();
    if (busy) return;
    lock(true);
    set('');
    try {
      const values = Object.fromEntries(new FormData(e.currentTarget));
      for (const k of Object.keys(values))
        if (!(values[k] = values[k].trim()))
          throw Error('Complete all fields.');
      const [path, body, method = 'POST'] = operation(action, row, values, id);
      const key = ['/requests', '/donations'].includes(path) ? id : undefined;
      await api(path, { method, body, key });
      done(action);
    } catch (err) {
      set(
        err.status === 409
          ? err.message + ' Close and refresh to see the current record.'
          : err.message,
      );
      lock(false);
    }
  }
  return (
    <Modal busy={busy} title={action} onClose={close}>
      {row.quantity && (
        <p className="summary">
          {row.quantity} × {row.itemName || row.category || 'units'} ·{' '}
          {row.location || short(row.allocationId || row.donationId)}
        </p>
      )}
      {unavailable ? (
        <p>{unavailable}</p>
      ) : (
        <form
          onSubmit={save}
          onInvalid={(e) => set(e.target.validationMessage)}
          onInput={() => set('')}
        >
          {suggestion && <p>Suggestion · {suggestion.reason}</p>}
          <Fields {...{ action, row, data, suggestion }} />
          {error && <ErrorState>{error}</ErrorState>}
          <Button disabled={busy}>{busy ? 'Saving…' : action}</Button>
        </form>
      )}
    </Modal>
  );
}

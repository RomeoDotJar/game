class DebugUI {
  constructor() {
    this.fields = new Map();
    this.inputs = new Map();
    this._isCollapsed = false;

    // 1. Create the main container
    this.container = document.createElement('div');
    Object.assign(this.container.style, {
      position: 'fixed',
      bottom: '10px',
      right: '10px',
      padding: '8px 12px',
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      color: '#00FF00',
      fontFamily: 'monospace',
      fontSize: '12px',
      borderRadius: '4px',
      pointerEvents: 'none', // Keep the main container click-through
      zIndex: '1000',
      lineHeight: '1.5',
      whiteSpace: 'pre',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
    });

    // 2. Create a header bar for the toggle button
    const header = document.createElement('div');
    Object.assign(header.style, {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '12px',
    });

    const title = document.createElement('span');
    title.textContent = 'DEBUG';
    title.style.color = '#888';
    title.style.fontWeight = 'bold';

    this.toggleBtn = document.createElement('button');
    this.toggleBtn.textContent = 'Hide';
    Object.assign(this.toggleBtn.style, {
      pointerEvents: 'auto', // Re-enable clicks for the button
      backgroundColor: '#222',
      color: '#00FF00',
      border: '1px solid #555',
      borderRadius: '3px',
      fontFamily: 'monospace',
      fontSize: '11px',
      padding: '1px 6px',
      cursor: 'pointer',
    });

    this.toggleBtn.addEventListener('click', () => {
      this.toggleCollapse();
    });

    header.appendChild(title);
    header.appendChild(this.toggleBtn);
    this.container.appendChild(header);

    // 3. Create a wrapper for all fields and inputs so they can be hidden together
    this.contentContainer = document.createElement('div');
    Object.assign(this.contentContainer.style, {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    });
    this.container.appendChild(this.contentContainer);

    document.body.appendChild(this.container);
  }

  /**
   * Toggle collapsing/expanding the debug fields
   */
  toggleCollapse(forceState) {
    this._isCollapsed = typeof forceState === 'boolean' ? forceState : !this._isCollapsed;
    this.contentContainer.style.display = this._isCollapsed ? 'none' : 'flex';
    this.toggleBtn.textContent = this._isCollapsed ? 'Show' : 'Hide';
  }

  /**
   * Add a new field to the debug UI
   */
  addField(key, initialValue = '') {
    const row = document.createElement('div');
    const label = document.createElement('span');
    label.textContent = `${key}: `;
    label.style.color = '#FFFFFF'; // White label

    const value = document.createElement('span');
    value.textContent = String(initialValue);

    row.appendChild(label);
    row.appendChild(value);
    this.contentContainer.appendChild(row); // Append to contentContainer

    if (value.textContent.length <= 0) {
      row.style.display = 'none';
    } else {
      row.style.display = 'block';
    }

    this.fields.set(key, value);
  }

  updateField(key, value) {
    const element = this.fields.get(key);
    if (!element) {
      this.addField(key, value);
      return;
    }

    if (element && element.parentElement) {
      element.textContent = String(value);
      if (element.textContent.length <= 0) {
        element.parentElement.style.display = 'none';
      } else {
        element.parentElement.style.display = 'block';
      }
    }
  }

  /**
   * Add an input field to the UI.
   * @param {string} key The label for the input.
   * @param {string | number} initialValue The starting value.
   * @param {(value: string) => void} onChange Callback fired when the user changes the value.
   * @returns {HTMLInputElement}
   */
  addInputField(key, initialValue, onChange) {
    if (this.inputs.get(key))
        return;
    const row = document.createElement('div');
    Object.assign(row.style, {
      pointerEvents: 'auto', // Re-enable clicks for this row
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '8px',
    });

    const label = document.createElement('span');
    label.textContent = `${key}: `;
    label.style.color = '#FFFFFF';

    const input = document.createElement('input');
    input.type = 'string'; // Default to number, can be changed later if needed
    input.value = String(initialValue);
    Object.assign(input.style, {
      width: '60px',
      backgroundColor: '#222',
      color: '#00FF00',
      border: '1px solid #555',
      fontFamily: 'monospace',
      fontSize: '12px',
      padding: '2px 4px',
      outline: 'none',
    });

    // Listen for changes (fires when the user presses Enter or clicks away)
    input.addEventListener('change', (e) => {
      onChange(e.target.value);
    });

    // Also listen for Enter key to blur the input and trigger change
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        input.blur();
      }
    });

    row.appendChild(label);
    row.appendChild(input);
    this.contentContainer.appendChild(row); // Append to contentContainer
    this.inputs.set(key, input);

    return input;
  }

  /**
   * Add an input field to the UI.
   * @param {string} key The label for the button.
   * @param {() => void} onChange Callback fired when the user presses the button.
   * @returns {HTMLInputElement}
   */
  addButton(key, onChange) {
    if (this.inputs.get(key))
        return;

    const row = document.createElement('div');
    Object.assign(row.style, {
      pointerEvents: 'auto', // Re-enable clicks for this row
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '8px',
    });

    const input = document.createElement('button');
    input.textContent = key;
    Object.assign(input.style, {
      width: '60px',
      backgroundColor: '#222',
      color: '#00FF00',
      border: '1px solid #555',
      fontFamily: 'monospace',
      fontSize: '12px',
      padding: '2px 4px',
      outline: 'none',
    });

    // Listen for changes (fires when the user presses Enter or clicks away)
    input.addEventListener('click', (e) => {
      if (!onChange)
        return;
      onChange();
    });

    row.appendChild(input);
    this.contentContainer.appendChild(row); // Append to contentContainer
    this.inputs.set(key, input);

    return input;
  }

  /**
   * Get the current value of an input field.
   */
  getInputValue(key) {
    return this.inputs.get(key)?.value;
  }

  /**
   * Toggle the entire UI's visibility (including the header/button)
   */
  setVisible(visible) {
    this.container.style.display = visible ? 'flex' : 'none';
  }

  /**
   * Returns the UI's visibility
   */
  isVisible = () => this.container.style.display !== 'none';
}

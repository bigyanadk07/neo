export default class HighlightBlockTool {
  private api: any;
  private readOnly: boolean;
  private data: { text: string };
  private wrapper: HTMLElement | null = null;

  constructor({ data, config, api, readOnly }: any) {
    this.api = api;
    this.readOnly = readOnly;
    this.data = {
      text: data.text || ''
    };
  }

  static get toolbox() {
    return {
      title: 'Highlight',
      icon: '<svg width="17" height="15" viewBox="0 0 17 15" xmlns="http://www.w3.org/2000/svg"><path d="M4.5 0h8a4.5 4.5 0 110 9h-8a4.5 4.5 0 010-9zm0 1.5a3 3 0 100 6h8a3 3 0 000-6h-8z"/></svg>'
    };
  }

  render() {
    this.wrapper = document.createElement('div');
    this.wrapper.classList.add('ce-highlight-block');
    
    const highlightContent = document.createElement('mark');
    highlightContent.classList.add('highlight-text');
    highlightContent.contentEditable = this.readOnly ? 'false' : 'true';
    highlightContent.textContent = this.data.text || 'Highlighted text';
    highlightContent.style.padding = '4px 8px';
    highlightContent.style.borderRadius = '4px';
    
    this.wrapper.appendChild(highlightContent);

    return this.wrapper;
  }

  save(blockContent: HTMLElement) {
    const mark = blockContent.querySelector('mark');
    return {
      text: mark?.textContent || ''
    };
  }

  static get sanitize() {
    return {
      text: true
    };
  }
}

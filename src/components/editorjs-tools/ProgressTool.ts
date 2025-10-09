class ProgressTool {
  static get toolbox() {
    return {
      title: 'Progress',
      icon: '<svg width="17" height="15" viewBox="0 0 336 276" xmlns="http://www.w3.org/2000/svg"><path d="M291 150V79c0-19-15-34-34-34H79c-19 0-34 15-34 34v42l67-44 81 72 27-17 71 50V150zm0 30l-71-50-27 17-81-72-67 44v92c0 19 15 34 34 34h178c17 0 31-12 34-29zM79 0h178c44 0 79 35 79 79v118c0 44-35 79-79 79H79c-44 0-79-35-79-79V79C0 35 35 0 79 0z"/></svg>',
    };
  }

  private api: any;
  private data: any;
  private wrapper: HTMLElement | undefined;

  constructor({ data, api }: any) {
    this.api = api;
    this.data = {
      percentage: data.percentage !== undefined ? data.percentage : 50,
      text: data.text || '',
    };
  }

  render() {
    this.wrapper = document.createElement('div');
    this.wrapper.classList.add('progress-tool');

    const input = document.createElement('input');
    input.placeholder = 'Progress description...';
    input.value = this.data.text;
    input.classList.add('progress-tool__input');
    input.addEventListener('input', (e: any) => {
      this.data.text = e.target.value;
    });

    const sliderContainer = document.createElement('div');
    sliderContainer.classList.add('progress-tool__slider-container');

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.value = this.data.percentage.toString();
    slider.classList.add('progress-tool__slider');

    const valueDisplay = document.createElement('span');
    valueDisplay.classList.add('progress-tool__value');
    valueDisplay.textContent = `${this.data.percentage}%`;

    slider.addEventListener('input', (e: any) => {
      this.data.percentage = parseInt(e.target.value);
      valueDisplay.textContent = `${this.data.percentage}%`;
      progressBar.style.width = `${this.data.percentage}%`;
    });

    const progressBarContainer = document.createElement('div');
    progressBarContainer.classList.add('progress-tool__bar-container');

    const progressBar = document.createElement('div');
    progressBar.classList.add('progress-tool__bar');
    progressBar.style.width = `${this.data.percentage}%`;

    progressBarContainer.appendChild(progressBar);
    sliderContainer.appendChild(slider);
    sliderContainer.appendChild(valueDisplay);

    this.wrapper.appendChild(input);
    this.wrapper.appendChild(sliderContainer);
    this.wrapper.appendChild(progressBarContainer);

    return this.wrapper;
  }

  save() {
    return this.data;
  }
}

export default ProgressTool;

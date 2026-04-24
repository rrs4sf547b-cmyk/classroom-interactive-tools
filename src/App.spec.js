import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from '../src/App.vue'

describe('Classroom interactive toolkit', () => {
  it('renders the four teacher tools', () => {
    const wrapper = mount(App)

    expect(wrapper.text()).toContain('學生分組抽籤')
    expect(wrapper.text()).toContain('小組競賽積分')
    expect(wrapper.text()).toContain('報告計時管理')
    expect(wrapper.text()).toContain('即時數位測驗卷')
  })

  it('can split students into the requested number of groups', async () => {
    const wrapper = mount(App)
    await wrapper.get('[data-testid="students-input"]').setValue('小明\n小華\n小美\n小強')
    await wrapper.get('[data-testid="group-count"]').setValue(2)
    await wrapper.get('[data-testid="draw-groups"]').trigger('click')

    expect(wrapper.findAll('[data-testid="group-card"]')).toHaveLength(2)
    expect(wrapper.text()).toContain('小明')
    expect(wrapper.text()).toContain('小強')
  })

  it('tracks team scores with increment and decrement controls', async () => {
    const wrapper = mount(App)
    await wrapper.get('[data-testid="score-plus-1"]').trigger('click')
    await wrapper.get('[data-testid="score-plus-1"]').trigger('click')
    await wrapper.get('[data-testid="score-minus-1"]').trigger('click')

    expect(wrapper.get('[data-testid="score-value-1"]').text()).toBe('1')
  })

  it('builds a digital quiz and grades selected answers', async () => {
    const wrapper = mount(App)
    await wrapper.get('[data-testid="quiz-question"]').setValue('水的化學式是？')
    await wrapper.get('[data-testid="quiz-options"]').setValue('H2O\nCO2\nO2')
    await wrapper.get('[data-testid="quiz-answer"]').setValue('H2O')
    await wrapper.get('[data-testid="add-question"]').trigger('click')

    await wrapper.get('[data-testid="answer-0-H2O"]').setChecked(true)
    await wrapper.get('[data-testid="submit-quiz"]').trigger('click')

    expect(wrapper.text()).toContain('得分：1 / 1')
  })
})

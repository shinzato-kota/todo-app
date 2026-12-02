/**
 * タスク一覧画面の、絞り込みの欄の操作。
 */

import { setFilterCondition, resetFilterConditions } from './state.js';
import { requestFilteredTasks } from './requests.js';

/**
 * キーワードを打ち終わってから、
 * 絞り込みのリクエストを送るまでの待ち時間(ミリ秒)。
 *
 * @type {number}
 */
const KEYWORD_WAIT_MILLISECONDS = 500;

/**
 * キーワードの待ち時間を数えているタイマーのID。
 *
 * 入力されるたびに、これで前のタイマーを止めて数え直す。
 *
 * @type {(number|null)}
 */
let keywordTimerId = null;

/**
 * 絞り込みの欄のボタン・カテゴリのプルダウン・キーワードの欄・
 * 「条件をリセット」ボタンを操作したときに、
 * 絞り込みのリクエストを送る関数を設定する。
 */
export function registerFilterHandlers() {
  registerFilterButtonHandler();
  registerCategorySelectHandler();
  registerKeywordInputHandler();
  registerResetButtonHandler();
}

/**
 * 絞り込みのボタンを押したときに、
 * 選んだ条件で絞り込みのリクエストを送る関数を設定する。
 *
 * 押したボタンだけを同じ条件の中で選ばれた状態にし、
 * 絞り込みのリクエストを送る。
 */
function registerFilterButtonHandler() {
  $('.js-filter-button').on('click', (event) => {
    const $button = $(event.currentTarget);
    selectFilterButton($button);
    const condition = $button.closest('.js-filter-group').data('condition');
    setFilterCondition(condition, $button.data('value'));
    requestFilteredTasks();
  });
}

/**
 * 絞り込みのボタンを、同じ条件の中で1つだけ選ばれた状態にする。
 *
 * @param {jQuery} $button 選ばれた状態にする絞り込みのボタン
 */
function selectFilterButton($button) {
  // 見た目はクラスで決め、
  // aria-pressedはスクリーンリーダーに選ばれているかを伝えるために付ける
  $button
    .closest('.js-filter-group')
    .find('.js-filter-button')
    .removeClass('filter-button--selected')
    .attr('aria-pressed', 'false');
  $button.addClass('filter-button--selected').attr('aria-pressed', 'true');
}

/**
 * カテゴリのプルダウンを変えたときに、
 * 選んだカテゴリで絞り込みのリクエストを送る関数を設定する。
 */
function registerCategorySelectHandler() {
  $('.js-category-select').on('change', (event) => {
    setFilterCondition('category', $(event.currentTarget).val());
    requestFilteredTasks();
  });
}

/**
 * キーワードの入力欄に入力したときに、
 * 待ち時間の後で絞り込みのリクエストを送る関数を設定する。
 */
function registerKeywordInputHandler() {
  const $input = $('.js-keyword-input');
  $input.on('input', (event) => {
    // 日本語の変換中は送らず、確定したとき(compositionend)に送る
    if (event.originalEvent.isComposing) {
      return;
    }
    scheduleKeywordFilter($input.val());
  });
  $input.on('compositionend', () => {
    scheduleKeywordFilter($input.val());
  });
}

/**
 * キーワードの入力が止まってから待ち時間が過ぎたら、
 * そのキーワードで絞り込みのリクエストを送る。
 *
 * 待ち時間の間にまた入力されたら、待ち直す。
 *
 * @param {string} keyword 入力欄のキーワード
 */
function scheduleKeywordFilter(keyword) {
  clearTimeout(keywordTimerId);
  keywordTimerId = setTimeout(() => {
    // 空白だけのキーワードは、条件なしにする
    setFilterCondition('keyword', keyword.trim());
    requestFilteredTasks();
  }, KEYWORD_WAIT_MILLISECONDS);
}

/**
 * 「条件をリセット」ボタンを押したときに、
 * 絞り込みの条件をすべて「すべて」に戻し、
 * 絞り込みのリクエストを送る関数を設定する。
 */
function registerResetButtonHandler() {
  $('.js-reset-button').on('click', () => {
    resetFilterInputs();
    // 条件を選んでいないときも送り、
    // 押したときの動きを条件の有無で変えない
    requestFilteredTasks();
  });
}

/**
 * 絞り込みの欄のボタン・キーワードの欄・カテゴリのプルダウンと、
 * 選んでいる絞り込みの条件を、すべて「すべて」(キーワードは空)に戻す。
 *
 * 待っているキーワードのタイマーも止める。
 */
function resetFilterInputs() {
  // 打ち終わって0.5秒たつ前に押したとき、
  // 後からキーワードの絞り込みが送られないよう止める
  clearTimeout(keywordTimerId);
  keywordTimerId = null;

  $('.js-filter-group').each((index, group) => {
    selectFilterButton($(group).find('.js-filter-button[data-value=""]'));
  });
  $('.js-keyword-input').val('');
  $('.js-category-select').val('');

  resetFilterConditions();
}

/**
 * タスク一覧画面の表と、表の場所に出す文の表示。
 *
 * 絞り込み中かどうかは、呼ぶ側から引数で受け取る。
 */

import { toClassValue } from '../common.js';

/**
 * 表の行を、絞り込みのAPIが返したタスクで作り直す。
 *
 * @param {Object[]} tasks 絞り込みのAPIが返したタスクの一覧
 * @param {boolean} filterApplied 絞り込みをかけていれば true
 */
export function renderTaskRows(tasks, filterApplied) {
  $('.js-task-table tbody')
    .empty()
    .append(tasks.map((task) => createTaskRow(task, filterApplied)));
}

/**
 * 絞り込みのAPIが返したタスク1件から、表の行をテンプレートから作る。
 *
 * @param {Object} task 絞り込みのAPIが返したタスク
 * @param {boolean} filterApplied 絞り込みをかけていれば true
 * @returns {jQuery} 表の行
 */
function createTaskRow(task, filterApplied) {
  const content = $('.js-task-row-template').prop('content');
  const $row = $(document.importNode(content, true).firstElementChild);

  // 一覧を開いたときにサーバーが作る行と同じ形にするため、値は属性に書く
  $row.attr('data-task-id', task.id);
  $row.attr('data-due-date-status', task.dueDateStatus);
  $row.addClass(`task-table-row--status_${toClassValue(task.status)}`);
  $row.addClass(`task-table-row--due_${toClassValue(task.dueDateStatus)}`);

  if (filterApplied) {
    $row.find('.js-sort-handle').remove();
  }

  fillTitleAndDescription($row, task);
  fillCategoryLabel($row, task.category);
  $row.find('.js-priority-cell').append(createPriorityBadge(task.priority));
  fillDueDate($row, task.dueDate);
  fillStatusSelect($row, task.status);

  const $editLink = $row.find('.js-edit-link');
  $editLink.attr('href', `${$editLink.attr('href')}/${task.id}/edit`);

  return $row;
}

/**
 * タスクの行に、タイトルと詳細を入れる。詳細がないタスクは、
 * 詳細の要素を取り除く。
 *
 * @param {jQuery} $row テンプレートから作ったタスクの行
 * @param {Object} task 絞り込みのAPIが返したタスク
 */
function fillTitleAndDescription($row, task) {
  // 利用者が入力した文字列をHTMLとして解釈させないため、文字列は.text()で入れる
  $row.find('.js-task-title').text(task.title);
  if (task.description === null) {
    $row.find('.js-task-description').remove();
  } else {
    $row.find('.js-task-description').text(task.description);
  }
}

/**
 * タスクの行に、カテゴリの色の印と名前を入れる。カテゴリなしのタスクは、
 * カテゴリの要素を取り除く。
 *
 * @param {jQuery} $row テンプレートから作ったタスクの行
 * @param {(Object|null)} category 絞り込みのAPIが返したタスクのカテゴリ。カテゴリなしのタスクは null
 */
function fillCategoryLabel($row, category) {
  if (category === null) {
    $row.find('.js-category-label').remove();
    return;
  }
  // 利用者が入力した文字列をHTMLとして解釈させないため、文字列は.text()で入れる
  $row.find('.js-category-name').text(category.name);
  if (category.color === null) {
    $row.find('.js-category-label').addClass('category-label--no-color');
  } else {
    $row.find('.js-category-color').css('color', category.color);
  }
}

/**
 * 優先度のバッジを、テンプレートを複製して作る。
 *
 * @param {string} priority 優先度の列挙型の値
 * @returns {jQuery} 優先度のバッジ
 */
function createPriorityBadge(priority) {
  const content = $('.js-priority-badge-template').prop('content');
  return $(content)
    .find(`.js-priority-badge[data-priority="${priority}"]`)
    .clone();
}

/**
 * タスクの行に、期限日を yyyy/MM/dd の形で入れる。期限のないタスクは、
 * 期限日と「期限切れ」のラベルの要素を取り除く。
 *
 * @param {jQuery} $row テンプレートから作ったタスクの行
 * @param {(string|null)} dueDate 絞り込みのAPIが返した yyyy-MM-dd の期限日。期限のないタスクは null
 */
function fillDueDate($row, dueDate) {
  if (dueDate === null) {
    $row.find('.js-due-date').remove();
    $row.find('.js-overdue-label').remove();
  } else {
    // APIは yyyy-MM-dd で返すため、一覧を開いたときと同じ yyyy/MM/dd にそろえる
    $row.find('.js-due-date').text(dueDate.replaceAll('-', '/'));
  }
}

/**
 * タスクの行のステータスのプルダウンで、タスクのステータスを選び、
 * ステータスのクラスと、失敗したときに戻す値を付ける。
 *
 * @param {jQuery} $row テンプレートから作ったタスクの行
 * @param {string} status ステータスの列挙型の値
 */
function fillStatusSelect($row, status) {
  const $select = $row.find('.js-status-select');
  $select.val(status);
  $select.addClass(`status-select--status_${toClassValue(status)}`);
  $select.attr('data-previous-status', status);
}

/**
 * 表の行の数と、絞り込みをかけているかに合わせて、
 * 表と0件のメッセージのうち1つだけを表示する。
 *
 * 行があれば表、行がなく絞り込みをかけていなければ「タスクはありません」、
 * 絞り込みをかけていれば「条件に合うタスクはありません」を出す。
 * 行があれば表の上の文も出し、絞り込みをかけていなければ並び替えのやり方の文、
 * かけていれば絞り込み中の文にする。
 *
 * @param {boolean} filterApplied 絞り込みをかけていれば true
 */
export function switchListDisplay(filterApplied) {
  hideListContents();
  if ($('.js-task-table tbody tr').length > 0) {
    $('.js-task-table, .js-sort-notice').prop('hidden', false);
    $('.js-sort-guide').prop('hidden', filterApplied);
    $('.js-filter-notice').prop('hidden', !filterApplied);
    return;
  }
  const messageSelector = filterApplied
    ? '.js-no-match-message'
    : '.js-empty-message';
  $(messageSelector).prop('hidden', false);
}

/**
 * 表と、0件・取得の失敗のメッセージと、表の上の文を、すべて隠す。
 */
function hideListContents() {
  $(
    '.js-task-table, .js-empty-message, .js-no-match-message, .js-load-error-message, .js-sort-notice',
  ).prop('hidden', true);
}

/**
 * 表と0件のメッセージを隠し、
 * タスクを取得できなかったことを表の場所に表示する。
 */
export function showLoadError() {
  hideListContents();
  $('.js-load-error-message').prop('hidden', false);
}

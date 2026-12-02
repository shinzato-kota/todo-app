/**
 * タスク一覧画面の、レスポンスを待つ間の操作の止め方と、
 * 絞り込みのリクエストの送り方。
 *
 * 待つ間に絞り込みの条件が変わったときは、
 * レスポンスが返ってから最後の条件で1回だけ絞り込みを送るため、
 * 待つ状態と絞り込みの送り方を、このファイルにまとめる。
 */

import {
  isWaiting,
  setWaiting,
  deferFilter,
  isFilterDeferred,
  clearDeferredFilter,
  isFilterApplied,
  buildFilterParams,
} from './state.js';
import { fetchTasks } from './api.js';
import { renderTaskRows, switchListDisplay, showLoadError } from './table.js';
import {
  recreateSortable,
  setSortableEnabled,
  cancelDragging,
} from './sortable-rows.js';

/**
 * 絞り込み・並び替え・ステータス変更・削除のどれかのレスポンスを待つ状態にし、
 * 行の並び替え・ステータス変更・削除の操作を、使えないようにする。
 *
 * 行をドラッグしている途中なら、その行を元の位置に戻す。
 */
export function startWaiting() {
  setWaiting(true);
  setSortableEnabled(false);
  $('.js-status-select, .js-delete-button').prop('disabled', true);
  cancelDragging();
}

/**
 * 絞り込み・並び替え・ステータス変更・削除のレスポンスを待つ状態を終え、
 * ステータス変更と削除を使えるようにし、
 * 行の並び替えは絞り込みをかけていないときだけ使えるようにする。
 *
 * 待つ間に絞り込みの条件が変わっていたら、操作を止めたまま、
 * 最後の条件で絞り込みのリクエストを送る。
 */
export function finishWaiting() {
  setWaiting(false);
  // 待つ間に変わった絞り込みの条件は、
  // 保存が確定し、前の絞り込みの結果も届いた後のここで送る
  if (isFilterDeferred()) {
    clearDeferredFilter();
    requestFilteredTasks();
    return;
  }
  // 絞り込み中も、ステータス変更と削除はできる決まりのため、
  // 絞り込みの有無を見ずに使えるようにする
  $('.js-status-select, .js-delete-button').prop('disabled', false);
  // 絞り込み中は行から「≡」を消しているが、「≡」の有無だけに頼らず、
  // 絞り込み中は並び替えできない決まりをここでも守る
  setSortableEnabled(!isFilterApplied());
}

/**
 * 選んでいる条件で絞り込みのAPIを呼び、表の行を作り直す。
 *
 * 絞り込み・並び替え・ステータス変更・削除のどれかのレスポンスを待つ間は、
 * 絞り込みのリクエストを送らず、そのレスポンスが返ってから最後の条件で送る。
 */
export function requestFilteredTasks() {
  // 保存が確定する前にタスクを読むと、
  // 並び替え・ステータス変更・削除の前の状態で表示され、
  // 前の絞り込みの結果が後から届くと、新しい条件の結果が上書きされるため、待つ
  if (isWaiting()) {
    deferFilter();
    return;
  }

  startWaiting();

  fetchTasks(buildFilterParams())
    .done(showFilteredTasks)
    .fail(handleFilterFailure)
    .always(finishWaiting);
}

/**
 * 絞り込みのAPIが返したタスクで、表の行を作り直す。
 *
 * @param {Object[]} tasks 絞り込みのAPIが返したタスクの一覧
 */
function showFilteredTasks(tasks) {
  const filterApplied = isFilterApplied();
  recreateSortable(() => renderTaskRows(tasks, filterApplied));
  switchListDisplay(filterApplied);
}

/**
 * 絞り込みのリクエストが失敗したときに、知らせを出し、
 * 表の場所にタスクを取得できなかったことを表示する。
 */
function handleFilterFailure() {
  // 画面の条件は利用者が最後に操作したとおりに残し、
  // 古い結果がその条件の結果に見えないよう表を隠す
  window.alert('絞り込みに失敗しました。');
  showLoadError();
}

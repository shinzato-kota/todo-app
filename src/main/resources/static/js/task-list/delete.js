/**
 * タスク一覧画面の、行の削除。
 */

import { isFilterApplied } from './state.js';
import { deleteTask } from './api.js';
import { startWaiting, finishWaiting } from './requests.js';
import { switchListDisplay } from './table.js';

/**
 * 行の「削除」ボタンを押したときに、
 * 確認してからタスクの削除のリクエストを送る関数を設定する。
 */
export function registerDeleteHandler() {
  // 絞り込みのたびに行は作り直す。作り直した行のボタンにも効くよう、
  // 表を対象にする
  $('.js-task-table').on('click', '.js-delete-button', (event) => {
    sendDeleteRequest($(event.currentTarget));
  });
}

/**
 * 確認ダイアログで同意が得られた場合のみ、
 * 押されたボタンの行のタスクの削除のリクエストを送り、
 * 成功した行を画面から取り除く。
 *
 * @param {jQuery} $button 押された「削除」ボタン
 */
function sendDeleteRequest($button) {
  const $row = $button.closest('tr');
  const taskId = $row.data('task-id');
  // どのタスクを消すのかダイアログで示すため、行のタイトルを取り出す
  const title = $row.find('.js-task-title').text();

  if (!window.confirm(`${title}\nこのタスクを削除します。よろしいですか？`)) {
    return;
  }

  // レスポンスを待つ間に再度押されると、
  // 削除済みのIDへ二重にリクエストを送ることになるため操作を止める
  startWaiting();

  deleteTask(taskId)
    .done(() => {
      $row.remove();
      switchListDisplay(isFilterApplied());
    })
    .fail((jqXHR) => {
      handleDeleteFailure(jqXHR, $row);
    })
    .always(finishWaiting);
}

/**
 * タスクの削除のリクエストが失敗したときに、知らせを出す。
 *
 * タスクが見つからなかった場合(404)は、行を取り除く。
 *
 * @param {jqXHR} jqXHR 削除のリクエストのjqXHR
 * @param {jQuery} $row 削除しようとしたタスクの行
 */
function handleDeleteFailure(jqXHR, $row) {
  // 404は、別のタブで削除したタスクを、古い画面で削除したとき。
  // 削除に成功したときと同じく、行を取り除く
  if (jqXHR.status === 404) {
    window.alert('タスクが見つかりません。');
    $row.remove();
    switchListDisplay(isFilterApplied());
    return;
  }
  window.alert('削除に失敗しました。');
}

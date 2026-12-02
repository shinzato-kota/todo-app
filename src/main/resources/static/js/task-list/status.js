/**
 * タスク一覧画面の、行のステータスの変更。
 */

import { toClassValue } from '../common.js';
import { isFilterApplied, isFilteredByStatusOrDue } from './state.js';
import { changeTaskStatus } from './api.js';
import {
  startWaiting,
  finishWaiting,
  requestFilteredTasks,
} from './requests.js';
import { switchListDisplay } from './table.js';

/**
 * 行のステータスのプルダウンを変えたときに、
 * ステータスの変更のリクエストを送る関数を設定する。
 */
export function registerStatusChangeHandler() {
  // 絞り込みのたびに行は作り直す。作り直した行のプルダウンにも効くよう、
  // 表を対象にする
  $('.js-task-table').on('change', '.js-status-select', (event) => {
    sendStatusChangeRequest($(event.currentTarget));
  });
}

/**
 * プルダウンで選んだステータスへの変更のリクエストを送る。
 *
 * ステータスか期限の条件で絞り込んでいるときは、変更が成功した後に、
 * 今の条件で絞り込みのリクエストを送る。
 *
 * @param {jQuery} $select 選択が変わったステータスのプルダウン
 */
function sendStatusChangeRequest($select) {
  const $row = $select.closest('tr');
  const taskId = $row.data('task-id');
  // 通信に失敗した場合の復元先として、変更前の値を控える
  const previousStatus = $select.data('previous-status');

  // レスポンスが返る前に次の変更を受け付けると、
  // 後から返ったレスポンスで表示が上書きされるため操作を止める
  startWaiting();

  changeTaskStatus(taskId, $select.val())
    .done((response) => {
      updateStatusDisplay($row, $select, previousStatus, response);
      // ステータスを変えて条件に合わなくなるのは、ステータスと期限の条件だけ
      if (isFilteredByStatusOrDue()) {
        requestFilteredTasks();
      }
    })
    .fail((jqXHR) => {
      handleStatusChangeFailure(jqXHR, $row, $select, previousStatus);
    })
    .always(finishWaiting);
}

/**
 * ステータスの変更のレスポンスに合わせて、
 * 行とプルダウンのステータスのクラスと、行の期限の状況のクラスを付け替える。
 *
 * @param {jQuery} $row ステータスを変えたタスクの行
 * @param {jQuery} $select ステータスを変えたプルダウン
 * @param {string} previousStatus 変更する前のステータスの列挙型の値
 * @param {Object} response ステータスの変更のAPIが返したタスク
 */
function updateStatusDisplay($row, $select, previousStatus, response) {
  $row.removeClass(`task-table-row--status_${toClassValue(previousStatus)}`);
  $row.addClass(`task-table-row--status_${toClassValue(response.status)}`);
  $select.removeClass(`status-select--status_${toClassValue(previousStatus)}`);
  $select.addClass(`status-select--status_${toClassValue(response.status)}`);
  // 完了・中止にすると期限切れでなくなるなど、
  // ステータスで期限の状況が変わるため、サーバーの判定で付け替える
  $row.removeClass(
    `task-table-row--due_${toClassValue($row.data('due-date-status'))}`,
  );
  $row.addClass(`task-table-row--due_${toClassValue(response.dueDateStatus)}`);
  $row.data('due-date-status', response.dueDateStatus);
  // 次回の失敗時に正しい値へ戻せるよう、控えている値を更新する
  $select.data('previous-status', response.status);
}

/**
 * ステータスの変更のリクエストが失敗したときに、知らせを出す。
 *
 * タスクが見つからなかった場合(404)は、行を取り除く。それ以外の場合は、
 * プルダウンの選択を変更する前のステータスに戻す。
 *
 * @param {jqXHR} jqXHR ステータスの変更のリクエストのjqXHR
 * @param {jQuery} $row ステータスを変えようとしたタスクの行
 * @param {jQuery} $select ステータスを変えようとしたプルダウン
 * @param {string} previousStatus 変更する前のステータスの列挙型の値
 */
function handleStatusChangeFailure(jqXHR, $row, $select, previousStatus) {
  // 404は、別のタブで削除したタスクのステータスを、古い画面で変えたとき。
  // 削除に成功したときと同じく、行を取り除く
  if (jqXHR.status === 404) {
    window.alert('タスクが見つかりません。');
    $row.remove();
    switchListDisplay(isFilterApplied());
    return;
  }
  // 画面の表示とデータベースの状態が食い違わないよう、選択を元に戻す
  $select.val(previousStatus);
  window.alert('ステータスの変更に失敗しました。');
}

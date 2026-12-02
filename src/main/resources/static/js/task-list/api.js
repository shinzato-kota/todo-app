/**
 * タスク一覧画面から呼ぶ、タスクのAPI。
 *
 * どの関数も、リクエストを送り、$.ajax の jqXHR を返す。
 */

import { buildApiUrl } from '../common.js';

/**
 * 条件に合うタスクを取得するリクエストを送る。
 *
 * @param {Object} params クエリ文字列にする条件
 * @returns {jqXHR} 絞り込みのリクエストのjqXHR
 */
export function fetchTasks(params) {
  return $.ajax({
    url: buildApiUrl('api/tasks'),
    method: 'GET',
    dataType: 'json',
    data: params,
  });
}

/**
 * タスクの並びを保存するリクエストを送る。
 *
 * @param {number[]} taskIds 表の上から順に並べたタスクのID
 * @returns {jqXHR} 並び替えのリクエストのjqXHR
 */
export function reorderTasks(taskIds) {
  return $.ajax({
    url: buildApiUrl('api/tasks/reorder'),
    method: 'PUT',
    contentType: 'application/json',
    data: JSON.stringify({ taskIds }),
  });
}

/**
 * タスクのステータスを変えるリクエストを送る。
 *
 * @param {number} taskId ステータスを変えるタスクのID
 * @param {string} status 変えた後のステータスの列挙型の値
 * @returns {jqXHR} ステータスの変更のリクエストのjqXHR
 */
export function changeTaskStatus(taskId, status) {
  return $.ajax({
    url: buildApiUrl(`api/tasks/${taskId}/status`),
    method: 'PATCH',
    contentType: 'application/json',
    dataType: 'json',
    data: JSON.stringify({ status }),
  });
}

/**
 * タスクを削除するリクエストを送る。
 *
 * @param {number} taskId 削除するタスクのID
 * @returns {jqXHR} 削除のリクエストのjqXHR
 */
export function deleteTask(taskId) {
  return $.ajax({
    url: buildApiUrl(`api/tasks/${taskId}`),
    method: 'DELETE',
  });
}

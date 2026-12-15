#include <assert.h>
#include <bare.h>
#include <js.h>

static js_value_t *
bare_async_context__call(js_env_t *env, js_value_t *fn, js_continuation_scope_t *scope) {
  int err;

  js_value_t *receiver;
  err = js_get_undefined(env, &receiver);
  assert(err == 0);

  js_value_t *result;
  err = js_call_function(env, receiver, fn, 0, NULL, &result);
  if (err < 0) result = NULL;

  err = js_close_continuation_scope(env, scope);
  assert(err == 0);

  return result;
}

static js_value_t *
bare_async_context_get(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 1;
  js_value_t *argv[1];

  err = js_get_callback_info(env, info, &argc, argv, NULL, NULL);
  assert(err == 0);

  assert(argc == 1);

  js_value_t *result;
  err = js_get_continuation_variable(env, argv[0], &result);
  assert(err == 0);

  return result;
}

static js_value_t *
bare_async_context_run(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 3;
  js_value_t *argv[3];

  err = js_get_callback_info(env, info, &argc, argv, NULL, NULL);
  assert(err == 0);

  assert(argc == 3);

  js_continuation_scope_t *scope;
  err = js_open_continuation_variable_scope(env, argv[0], argv[1], &scope);
  assert(err == 0);

  return bare_async_context__call(env, argv[2], scope);
}

static js_value_t *
bare_async_context_snapshot(js_env_t *env, js_callback_info_t *info) {
  int err;

  js_value_t *result;
  err = js_get_continuation_snapshot(env, &result);
  assert(err == 0);

  return result;
}

static js_value_t *
bare_async_context_restore(js_env_t *env, js_callback_info_t *info) {
  int err;

  size_t argc = 2;
  js_value_t *argv[2];

  err = js_get_callback_info(env, info, &argc, argv, NULL, NULL);
  assert(err == 0);

  assert(argc == 2);

  js_continuation_scope_t *scope;
  err = js_open_continuation_scope(env, argv[0], &scope);
  assert(err == 0);

  return bare_async_context__call(env, argv[1], scope);
}

static js_value_t *
bare_async_context_exports(js_env_t *env, js_value_t *exports) {
  int err;

#define V(name, fn) \
  { \
    js_value_t *val; \
    err = js_create_function(env, name, -1, fn, NULL, &val); \
    assert(err == 0); \
    err = js_set_named_property(env, exports, name, val); \
    assert(err == 0); \
  }

  V("get", bare_async_context_get)
  V("run", bare_async_context_run)
  V("snapshot", bare_async_context_snapshot)
  V("restore", bare_async_context_restore)
#undef V

  return exports;
}

BARE_MODULE(bare_async_context, bare_async_context_exports)

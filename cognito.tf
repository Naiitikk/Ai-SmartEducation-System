resource "aws_cognito_user_pool" "user_pool" {
  name = "${var.prefix}-user-pool-${var.environment}"

  auto_verified_attributes = ["email"]

  schema {
    name = "email"
    attribute_data_type = "String"
    required = true
  }

  tags = { Name = "${var.prefix}-user-pool" }
}

resource "aws_cognito_user_pool_client" "app_client" {
  name         = "${var.prefix}-app-client"
  user_pool_id = aws_cognito_user_pool.user_pool.id

  explicit_auth_flows = ["ALLOW_USER_SRP_AUTH", "ALLOW_REFRESH_TOKEN_AUTH"]
  prevent_user_existence_errors = "ENABLED"
}

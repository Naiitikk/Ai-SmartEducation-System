data "aws_iam_policy_document" "opensearch_access" {
  statement {
    actions = ["es:*"]
    principals {
      type        = "AWS"
      identifiers = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:root"]
    }
    effect = "Allow"
  }
}

resource "aws_security_group" "opensearch_sg" {
  name   = "${var.prefix}-opensearch-sg"
  vpc_id = aws_vpc.main.id

  ingress {
    from_port       = 443
    to_port         = 443
    protocol        = "tcp"
    security_groups = [aws_security_group.alb_sg.id]
  }

  egress { from_port = 0; to_port = 0; protocol = "-1"; cidr_blocks = ["0.0.0.0/0"] }
  tags = { Name = "${var.prefix}-opensearch-sg" }
}

resource "aws_opensearch_domain" "os" {
  count = var.create_opensearch ? 1 : 0

  domain_name    = "${var.prefix}-os-${var.environment}"
  engine_version = "OpenSearch_1.0"

  cluster_config {
    instance_type  = "t3.small.search"
    instance_count = 1
  }

  ebs_options { ebs_enabled = true; volume_size = 10 }

  vpc_options {
    subnet_ids         = aws_subnet.private[*].id
    security_group_ids = [aws_security_group.opensearch_sg.id]
  }

  access_policies = data.aws_iam_policy_document.opensearch_access.json
}
